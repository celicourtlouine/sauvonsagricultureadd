import type { D1Database, PagesFunction } from '../_types';

interface Env {
  DB: D1Database;
}

interface NewsletterRequest {
  email?: unknown;
}

export const onRequestPost: PagesFunction<Env> = async (context) => {
  let body: unknown;

  try {
    body = await context.request.json();
  } catch {
    return Response.json({ error: 'Corps JSON invalide' }, { status: 400 });
  }

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return Response.json({ error: 'Adresse e-mail invalide' }, { status: 400 });
  }

  const emailValue = (body as NewsletterRequest).email;
  const email = typeof emailValue === 'string' ? emailValue.trim().toLowerCase() : '';

  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return Response.json({ error: 'Adresse e-mail invalide' }, { status: 400 });
  }

  try {
    await context.env.DB.prepare(
      `INSERT INTO newsletter_subscriptions (id, email, status, frequency, interests)
       VALUES (?, ?, 'active', 'weekly', '[]')
       ON CONFLICT(email) DO UPDATE SET status = 'active', unsubscribed_at = NULL`
    )
      .bind(crypto.randomUUID(), email)
      .run();

    return Response.json({ success: true });
  } catch (error) {
    console.error('Échec de l’inscription à l’infolettre dans D1', error);
    return Response.json(
      { error: 'Erreur lors de l’inscription à l’infolettre' },
      { status: 500 }
    );
  }
};
