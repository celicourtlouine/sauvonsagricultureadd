import { isSameOriginRequest } from '../_auth';
import { hasEmailConfig, sendEmail, type EmailEnv } from '../_email';
import { consumeLimit, rateLimitIpKey, RATE_WINDOW_SECONDS } from '../_rateLimit';
import type { D1Database, PagesFunction } from '../_types';

interface Env extends EmailEnv {
  DB: D1Database;
}

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const MAX_REQUEST_SIZE = MAX_FILE_SIZE + 64 * 1024;
const DOCX_TYPE = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

function isDocx(bytes: Uint8Array): boolean {
  if (bytes.length < 22 || bytes[0] !== 0x50 || bytes[1] !== 0x4b || bytes[2] !== 3 || bytes[3] !== 4) return false;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const min = Math.max(0, bytes.length - 65557);
  for (let end = bytes.length - 22; end >= min; end--) {
    if (view.getUint32(end, true) !== 0x06054b50 || end + 22 + view.getUint16(end + 20, true) !== bytes.length) continue;
    const count = view.getUint16(end + 10, true);
    const directorySize = view.getUint32(end + 12, true);
    let offset = view.getUint32(end + 16, true);
    if (view.getUint16(end + 4, true) !== 0 || view.getUint16(end + 6, true) !== 0 ||
      view.getUint16(end + 8, true) !== count || offset + directorySize !== end) return false;
    const names = new Set<string>();
    for (let i = 0; i < count; i++) {
      if (offset + 46 > end || view.getUint32(offset, true) !== 0x02014b50) return false;
      const nameLength = view.getUint16(offset + 28, true);
      const next = offset + 46 + nameLength + view.getUint16(offset + 30, true) + view.getUint16(offset + 32, true);
      const localOffset = view.getUint32(offset + 42, true);
      if (next > end || localOffset + 4 > end || view.getUint32(localOffset, true) !== 0x04034b50) return false;
      names.add(new TextDecoder().decode(bytes.subarray(offset + 46, offset + 46 + nameLength)));
      offset = next;
    }
    return offset === end && names.has('[Content_Types].xml') && names.has('word/document.xml');
  }
  return false;
}

async function readBoundedBody(request: Request): Promise<Uint8Array | null> {
  if (!request.body) return new Uint8Array();
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MAX_REQUEST_SIZE) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  const body = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return body;
}

function base64(bytes: Uint8Array): string {
  let value = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    value += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(value);
}

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (!isSameOriginRequest(request)) return Response.json({ error: 'Origine invalide.' }, { status: 403 });
  if (!request.headers.get('Content-Type')?.toLowerCase().startsWith('multipart/form-data;')) {
    return Response.json({ error: 'Format de formulaire invalide.' }, { status: 415 });
  }
  const ip = request.headers.get('CF-Connecting-IP');
  if (!ip) return Response.json({ error: 'Adresse réseau indisponible.' }, { status: 400 });
  const contentLength = request.headers.get('Content-Length');
  if (contentLength && Number(contentLength) > MAX_REQUEST_SIZE) {
    return Response.json({ error: 'Fichier trop volumineux (maximum 5 Mo).', code: 'FILE_SIZE' }, { status: 413 });
  }

  let form: FormData;
  try {
    const body = await readBoundedBody(request);
    if (!body) return Response.json({ error: 'Fichier trop volumineux (maximum 5 Mo).', code: 'FILE_SIZE' }, { status: 413 });
    form = await new Request(request.url, {
      method: 'POST',
      headers: { 'Content-Type': request.headers.get('Content-Type') ?? '' },
      body,
    }).formData();
  } catch {
    return Response.json({ error: 'Formulaire invalide.', code: 'INVALID' }, { status: 400 });
  }
  const read = (key: string, limit: number): string | null => {
    const values = form.getAll(key);
    if (values.length !== 1 || typeof values[0] !== 'string') return null;
    const value = values[0].trim();
    return value && value.length <= limit ? value : null;
  };
  const name = read('name', 120);
  const email = read('email', 254);
  const bio = read('bio', 1000);
  const title = read('title', 200);
  const files = form.getAll('file');
  const file = files[0];
  if (form.get('company_alt') || !name || !email || !bio || !title ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || /[\r\n]/.test(title) ||
    files.length !== 1 || !(file instanceof File)) {
    return Response.json({ error: 'Veuillez vérifier les champs du formulaire.', code: 'INVALID' }, { status: 400 });
  }
  if (file.size === 0 || file.size > MAX_FILE_SIZE) {
    return Response.json({ error: 'Fichier vide ou trop volumineux (maximum 5 Mo).', code: 'FILE_SIZE' }, { status: 413 });
  }
  let bytes: Uint8Array;
  try {
    bytes = new Uint8Array(await file.arrayBuffer());
  } catch {
    return Response.json({ error: 'Impossible de lire le fichier.', code: 'INVALID' }, { status: 400 });
  }
  const pdf = /\.pdf$/i.test(file.name) && bytes.length >= 5 &&
    bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46 && bytes[4] === 0x2d;
  const docx = /\.docx$/i.test(file.name) && isDocx(bytes);
  if (!pdf && !docx) {
    return Response.json({ error: 'Ajoutez un fichier PDF ou DOCX valide.', code: 'FILE_TYPE' }, { status: 415 });
  }
  if (!hasEmailConfig(env)) {
    console.error('Configuration du service de courriel de soumission absente ou invalide.');
    return Response.json({ error: 'Service de courriel indisponible.', code: 'UNAVAILABLE' }, { status: 503 });
  }
  try {
    const now = Math.floor(Date.now() / 1000);
    await env.DB.prepare('DELETE FROM partnership_rate_limits WHERE window_started_at <= ?')
      .bind(now - RATE_WINDOW_SECONDS).run();
    const ipKey = await rateLimitIpKey(ip);
    if (!(await consumeLimit(env.DB, `submission:ip:${ipKey}`, 5, now)) ||
      !(await consumeLimit(env.DB, 'submission:global', 100, now))) {
      return Response.json({ error: 'Trop de demandes. Réessayez plus tard.', code: 'RATE_LIMIT' }, { status: 429 });
    }
    await sendEmail(env, {
      subject: `Proposition d’article : ${title}`,
      text: `Nom : ${name}\nCourriel : ${email}\nTitre de l’article : ${title}\n\nPrésentation :\n${bio}`,
      replyTo: email,
      attachments: [{
        content: base64(bytes),
        filename: pdf ? 'article.pdf' : 'article.docx',
        type: pdf ? 'application/pdf' : DOCX_TYPE,
        disposition: 'attachment',
      }],
    });
    return Response.json({ success: true });
  } catch (error) {
    console.error('Échec de l’envoi de la proposition d’article', error);
    return Response.json({ error: 'Impossible d’envoyer la proposition.', code: 'UNAVAILABLE' }, { status: 503 });
  }
};
