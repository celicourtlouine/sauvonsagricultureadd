import { isSameOriginRequest } from '../_auth';
import { hasEmailConfig, sendEmail, type EmailEnv } from '../_email';
import { consumeLimit, rateLimitIpKey, RATE_WINDOW_SECONDS } from '../_rateLimit';
import type { D1Database, PagesFunction } from '../_types';

interface Env extends EmailEnv {
  DB: D1Database;
}

const MAX_BODY_BYTES = 8192;

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (!isSameOriginRequest(request)) return Response.json({ error: 'Origine invalide.' }, { status: 403 });
  const ip = request.headers.get('CF-Connecting-IP');
  if (!ip) return Response.json({ error: 'Adresse réseau indisponible.' }, { status: 400 });
  if (Number(request.headers.get('Content-Length')) > MAX_BODY_BYTES) {
    return Response.json({ error: 'Message trop volumineux.' }, { status: 413 });
  }

  let body: unknown;
  try {
    const reader = request.body?.getReader();
    if (!reader) return Response.json({ error: 'Données invalides.' }, { status: 400 });
    const decoder = new TextDecoder();
    let text = '';
    let size = 0;
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BODY_BYTES) {
        await reader.cancel();
        return Response.json({ error: 'Message trop volumineux.' }, { status: 413 });
      }
      text += decoder.decode(value, { stream: true });
    }
    body = JSON.parse(text + decoder.decode());
  } catch {
    return Response.json({ error: 'Données invalides.' }, { status: 400 });
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return Response.json({ error: 'Données invalides.' }, { status: 400 });
  }
  const fields = body as Record<string, unknown>;
  const read = (key: string, max: number): string | null => {
    const value = fields[key];
    if (typeof value !== 'string') return null;
    const trimmed = value.trim();
    return trimmed && trimmed.length <= max ? trimmed : null;
  };
  const name = read('name', 200);
  const email = read('email', 254);
  const subject = read('subject', 200);
  const message = read('message', 500);
  if (fields.company_alt || !name || !email || !subject || !message ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || /[\r\n]/.test(subject)) {
    return Response.json({ error: 'Veuillez vérifier les champs du formulaire.' }, { status: 400 });
  }
  if (!hasEmailConfig(env)) {
    console.error('Configuration du service de courriel de partage de nouvelle absente ou invalide.');
    return Response.json({ error: 'Service de courriel indisponible.' }, { status: 503 });
  }

  try {
    const now = Math.floor(Date.now() / 1000);
    await env.DB.prepare('DELETE FROM partnership_rate_limits WHERE window_started_at <= ?')
      .bind(now - RATE_WINDOW_SECONDS).run();
    const ipKey = await rateLimitIpKey(ip);
    if (!(await consumeLimit(env.DB, `story:ip:${ipKey}`, 5, now)) ||
      !(await consumeLimit(env.DB, 'story:global', 100, now))) {
      return Response.json({ error: 'Trop de demandes. Réessayez plus tard.' }, { status: 429 });
    }
    await sendEmail(env, {
      subject: `Nouvelle partagée : ${subject}`,
      text: `Nom : ${name}\nCourriel : ${email}\nSujet : ${subject}\n\n${message}`,
      replyTo: email,
    });
    return Response.json({ success: true });
  } catch (error) {
    console.error('Échec de l’envoi de la nouvelle', error);
    return Response.json({ error: 'Impossible d’envoyer la nouvelle.' }, { status: 503 });
  }
};
