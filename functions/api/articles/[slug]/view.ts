import { isSameOriginRequest } from '../../../_auth';
import type { D1Database, PagesFunction } from '../../../_types';

interface Env {
  DB: D1Database;
}

export const onRequestPost: PagesFunction<Env> = async (context) => {
  if (!isSameOriginRequest(context.request)) {
    return Response.json({ error: 'Origine de requête invalide.' }, { status: 403 });
  }

  let slug: string;
  try {
    const segments = new URL(context.request.url).pathname.split('/');
    slug = decodeURIComponent(segments[segments.length - 2] ?? '');
  } catch {
    return Response.json({ error: 'Identifiant d’article invalide.' }, { status: 400 });
  }
  if (!slug || slug.length > 120) {
    return Response.json({ error: 'Identifiant d’article invalide.' }, { status: 400 });
  }

  try {
    const { results } = await context.env.DB.prepare(
      `UPDATE articles SET view_count = COALESCE(view_count, 0) + 1
       WHERE slug = ? AND status = 'published' AND is_deleted = 0 AND section != 'chroniques'
       RETURNING id`,
    ).bind(slug).all();
    if (results.length === 0) {
      return Response.json({ error: 'Article introuvable.' }, { status: 404 });
    }
    return Response.json({ success: true });
  } catch (error) {
    console.error('Échec du comptage de la vue de l’article', error);
    return Response.json({ error: 'Impossible de comptabiliser la vue.' }, { status: 500 });
  }
};
