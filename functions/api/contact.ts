import { isSameOriginRequest } from '../_auth';
import { hasEmailConfig, sendEmail, type EmailEnv } from '../_email';
import type { PagesFunction } from '../_types';

const MAX_BODY_LENGTH = 8192;

const errorResponse = (message: string, status: number): Response =>
  Response.json({ message }, { status });

export const onRequestPost: PagesFunction<EmailEnv> = async ({ request, env }) => {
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

  if (!hasEmailConfig(env)) {
    console.error('Configuration du service de courriel de contact absente ou invalide.');
    return errorResponse('Service de courriel indisponible.', 503);
  }

  try {
    await sendEmail(env, {
      subject: `Message du site : ${subject}`,
      text: `Nom : ${name}\nCourriel : ${email}\n\n${message}`,
    });
    return Response.json({ code: 'OK' });
  } catch (error) {
    console.error('Échec de l’envoi du formulaire de contact', error);
    return errorResponse('Impossible d’envoyer votre message. Réessayez plus tard.', 503);
  }
};
