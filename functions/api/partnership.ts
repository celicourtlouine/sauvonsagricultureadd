import { isSameOriginRequest } from '../_auth';
import type { D1Database, PagesFunction } from '../_types';

interface Env {
  DB: D1Database;
  MICROSOFT_TENANT_ID: string;
  MICROSOFT_CLIENT_ID: string;
  MICROSOFT_CLIENT_SECRET: string;
}

const RECIPIENT = 'partenariat@sauvagri.com';
const WINDOW_SECONDS = 15 * 60;

async function consumeLimit(db: D1Database, key: string, limit: number, now: number): Promise<boolean> {
  const { results } = await db.prepare(
    `INSERT INTO partnership_rate_limits (key, window_started_at, attempts)
     VALUES (?, ?, 1)
     ON CONFLICT(key) DO UPDATE SET
       window_started_at = CASE WHEN window_started_at <= ? THEN excluded.window_started_at ELSE window_started_at END,
       attempts = CASE WHEN window_started_at <= ? THEN 1 ELSE attempts + 1 END
     WHERE window_started_at <= ? OR attempts < ?
     RETURNING attempts`,
  ).bind(key, now, now - WINDOW_SECONDS, now - WINDOW_SECONDS, now - WINDOW_SECONDS, limit).all();
  return results.length === 1;
}

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (!isSameOriginRequest(request)) {
    return Response.json({ error: 'Origine invalide.' }, { status: 403 });
  }
  const ip = request.headers.get('CF-Connecting-IP');
  if (!ip) return Response.json({ error: 'Adresse réseau indisponible.' }, { status: 400 });

  let body: unknown;
  try {
    const text = await request.text();
    if (text.length > 8192) return Response.json({ error: 'Message trop volumineux.' }, { status: 413 });
    body = JSON.parse(text);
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
  const organisation = read('organisation', 200);
  const contact = read('contact', 200);
  const email = read('email', 254);
  const organisationType = read('organisation_type', 30);
  const subject = read('subject', 200);
  const message = read('message', 500);
  if (
    fields.company_alt ||
    !organisation || !contact || !email || !subject || !message ||
    !organisationType || !['institution', 'media', 'company', 'other'].includes(organisationType) ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    /[\r\n]/.test(subject)
  ) {
    return Response.json({ error: 'Veuillez vérifier les champs du formulaire.' }, { status: 400 });
  }
  if (
    !/^[0-9a-f-]{36}$/i.test(env.MICROSOFT_TENANT_ID || '') ||
    !/^[0-9a-f-]{36}$/i.test(env.MICROSOFT_CLIENT_ID || '') ||
    !env.MICROSOFT_CLIENT_SECRET
  ) {
    console.error('Configuration Microsoft 365 absente ou invalide.');
    return Response.json({ error: 'Service de courriel indisponible.' }, { status: 503 });
  }

  try {
    const now = Math.floor(Date.now() / 1000);
    await env.DB.prepare('DELETE FROM partnership_rate_limits WHERE window_started_at <= ?')
      .bind(now - WINDOW_SECONDS).run();
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(ip));
    const ipKey = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
    if (!(await consumeLimit(env.DB, `ip:${ipKey}`, 5, now)) ||
        !(await consumeLimit(env.DB, 'global', 100, now))) {
      return Response.json({ error: 'Trop de demandes. Réessayez plus tard.' }, { status: 429 });
    }

    const tokenResponse = await fetch(`https://login.microsoftonline.com/${env.MICROSOFT_TENANT_ID}/oauth2/v2.0/token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: env.MICROSOFT_CLIENT_ID,
        client_secret: env.MICROSOFT_CLIENT_SECRET,
        scope: 'https://graph.microsoft.com/.default',
        grant_type: 'client_credentials',
      }),
    });
    if (!tokenResponse.ok) throw new Error(`Microsoft token HTTP ${tokenResponse.status}`);
    const token: unknown = await tokenResponse.json();
    if (!token || typeof token !== 'object' || !('access_token' in token) || typeof token.access_token !== 'string' || !token.access_token) {
      throw new Error('Réponse de jeton Microsoft invalide.');
    }
    const response = await fetch(`https://graph.microsoft.com/v1.0/users/${encodeURIComponent(RECIPIENT)}/sendMail`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token.access_token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: {
          subject: `Proposition de partenariat : ${subject}`,
          body: {
            contentType: 'Text',
            content: `Organisation : ${organisation}\nType : ${organisationType}\nContact : ${contact}\nCourriel : ${email}\n\n${message}`,
          },
          toRecipients: [{ emailAddress: { address: RECIPIENT } }],
          replyTo: [{ emailAddress: { address: email } }],
        },
      }),
    });
    if (response.status !== 202) throw new Error(`Microsoft Graph HTTP ${response.status}`);
    return Response.json({ success: true });
  } catch (error) {
    console.error('Échec de l’envoi de la proposition de partenariat', error);
    return Response.json({ error: 'Impossible d’envoyer la proposition.' }, { status: 503 });
  }
};
