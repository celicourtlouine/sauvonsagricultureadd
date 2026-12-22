import { isSameOriginRequest } from '../_auth';
import type { PagesFunction } from '../_types';

interface Env {
  CLOUDFLARE_ACCOUNT_ID: string;
  CLOUDFLARE_EMAIL_API_TOKEN: string;
  CONTACT_FROM: string;
}

const RECIPIENT = 'herlest181@gmail.com';
const MAX_BODY_LENGTH = 8192;

const errorResponse = (message: string, status: number): Response =>
  Response.json({ message }, { status });

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (!isSameOriginRequest(request)) {
    return errorResponse('Origine invalide.', 403);
  }

  if (!request.headers.get('Content-Type')?.startsWith('application/x-www-form-urlencoded')) {
    return errorResponse('Format de formulaire invalide.', 415);
  }

  const contentLength = Number(request.headers.get('Content-Length') || 0);
  if (contentLength > MAX_BODY_LENGTH) {
    return errorResponse('Message trop volumineux.', 413);
  }

  let body: string;
  try {
    body = await request.text();
  } catch {
    return errorResponse('Impossible de lire le formulaire.', 400);
  }
  if (body.length > MAX_BODY_LENGTH) {
    return errorResponse('Message trop volumineux.', 413);
  }

  const fields = new URLSearchParams(body);
  if (fields.get('company_alt')?.trim()) {
    return Response.json({ code: 'OK' });
  }

  const readField = (name: string, maxLength: number): string => {
    const value = fields.get(name)?.trim() || '';
    return value.length <= maxLength ? value : '';
  };
  const name = readField('name', 120);
  const email = readField('email', 254);
  const subject = readField('subject', 200);
  const message = readField('message', 500);

  if (
    !name ||
    !subject ||
    !message ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    /[\r\n]/.test(subject)
  ) {
    return errorResponse('Veuillez vérifier les champs du formulaire.', 400);
  }

  if (
    !/^[0-9a-f]{32}$/i.test(env.CLOUDFLARE_ACCOUNT_ID || '') ||
    !env.CLOUDFLARE_EMAIL_API_TOKEN ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(env.CONTACT_FROM || '')
  ) {
    console.error('Configuration du service de courriel de contact absente ou invalide.');
    return errorResponse('Service de courriel indisponible.', 503);
  }

  try {
    const response = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${env.CLOUDFLARE_ACCOUNT_ID}/email/sending/send`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${env.CLOUDFLARE_EMAIL_API_TOKEN}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          to: [RECIPIENT],
          from: env.CONTACT_FROM,
          subject: `Message du site : ${subject}`,
          text: `Nom : ${name}\nCourriel : ${email}\n\n${message}`,
        }),
      },
    );
    const responseText = await response.text();
    let result: unknown = null;
    try {
      result = JSON.parse(responseText);
    } catch {
      result = null;
    }

    const payload = isRecord(result) ? result : null;
    const sendResult = payload && isRecord(payload.result) ? payload.result : null;
    if (!response.ok || payload?.success !== true || typeof sendResult?.message_id !== 'string') {
      const providerErrors = Array.isArray(payload?.errors) ? payload.errors : [];
      const providerMessage = providerErrors
        .map((error) => (isRecord(error) && typeof error.message === 'string' ? error.message : ''))
        .filter(Boolean)
        .join('; ');
      throw new Error(`Cloudflare Email API HTTP ${response.status}: ${providerMessage || 'Réponse invalide.'}`);
    }

    return Response.json({ code: 'OK' });
  } catch (error) {
    console.error('Échec de l’envoi du formulaire de contact', error);
    return errorResponse('Impossible d’envoyer votre message. Réessayez plus tard.', 503);
  }
};
