import { getAuthenticatedSession, isSameOriginRequest } from '../_auth';
import type { AuthEnv } from '../_auth';
import type { PagesFunction } from '../_types';
import { activateNewsletterSubscription } from '../_newsletter';

const respond = (body: object, status = 200) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'private, no-store' } });

export const onRequestGet: PagesFunction<AuthEnv> = async (context) => {
  try {
    const session = await getAuthenticatedSession(context.request, context.env.DB);
    if (!session) return respond({ error: 'Authentification requise.' }, 401);

    const { results: subscriptions } = await context.env.DB.prepare(
      "SELECT id FROM newsletter_subscriptions WHERE email = ? COLLATE NOCASE AND status = 'active' LIMIT 1",
    ).bind(session.user.email).all();
    if (subscriptions.length === 0) return respond({ error: 'Abonnement à l’infolettre requis.' }, 403);

    const { results } = await context.env.DB.prepare(
      `SELECT slug, section, title_fr, title_en, COALESCE(published_at, created_at) AS published_at
       FROM articles
       WHERE status = 'published' AND is_deleted = 0
       ORDER BY published_at DESC, created_at DESC
       LIMIT 10`,
    ).all();

    return respond({ data: results });
  } catch (error) {
    console.error('Échec de lecture des notifications', error);
    return respond({ error: 'Impossible de charger les notifications.' }, 500);
  }
};

export const onRequestPost: PagesFunction<AuthEnv> = async (context) => {
  if (!isSameOriginRequest(context.request)) return respond({ error: 'Origine de requête invalide.' }, 403);

  try {
    const session = await getAuthenticatedSession(context.request, context.env.DB);
    if (!session) return respond({ error: 'Authentification requise.' }, 401);
    await activateNewsletterSubscription(context.env.DB, session.user.email);
    return respond({ success: true });
  } catch (error) {
    console.error('Échec de l’inscription à l’infolettre', error);
    return respond({ error: 'Impossible de s’inscrire à l’infolettre.' }, 500);
  }
};
