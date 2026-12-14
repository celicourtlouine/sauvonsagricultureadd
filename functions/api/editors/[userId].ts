import { isSameOriginRequest, requireChiefEditor } from '../../_auth';
import type { D1Database, PagesFunction } from '../../_types';

interface Env {
  DB: D1Database;
}

const getUserId = (request: Request): string =>
  decodeURIComponent(new URL(request.url).pathname.split('/').pop() ?? '');

export const onRequestPut: PagesFunction<Env> = async (context) => {
  if (!isSameOriginRequest(context.request)) {
    return Response.json({ error: 'Origine de requête invalide.' }, { status: 403 });
  }
  const authorization = await requireChiefEditor(context);
  if (authorization instanceof Response) return authorization;

  let status: unknown;
  try {
    const body: unknown = await context.request.json();
    if (typeof body !== 'object' || body === null || Array.isArray(body)) {
      return Response.json({ error: 'Statut de rédacteur invalide.' }, { status: 400 });
    }
    status = (body as { status?: unknown }).status;
  } catch {
    return Response.json({ error: 'Données JSON invalides.' }, { status: 400 });
  }
  if (status !== 'pending' && status !== 'approved' && status !== 'blocked') {
    return Response.json({ error: 'Statut de rédacteur invalide.' }, { status: 400 });
  }

  try {
    const userId = getUserId(context.request);
    const { results = [] } = await context.env.DB.prepare(
      'SELECT user_id FROM editor_profiles WHERE user_id = ? LIMIT 1',
    )
      .bind(userId)
      .all();
    if (results.length === 0) {
      return Response.json({ error: 'Rédacteur introuvable.' }, { status: 404 });
    }
    await context.env.DB.prepare(
      `UPDATE editor_profiles
       SET status = ?, approved_at = CASE WHEN ? = 'approved' THEN ? ELSE approved_at END
       WHERE user_id = ?`,
    )
      .bind(status, status, new Date().toISOString(), userId)
      .run();
    return Response.json({ success: true });
  } catch (error) {
    console.error('Échec de mise à jour du profil rédacteur dans D1', error);
    return Response.json({ error: 'Impossible de modifier le rédacteur.' }, { status: 500 });
  }
};

export const onRequestDelete: PagesFunction<Env> = async (context) => {
  if (!isSameOriginRequest(context.request)) {
    return Response.json({ error: 'Origine de requête invalide.' }, { status: 403 });
  }
  const authorization = await requireChiefEditor(context);
  if (authorization instanceof Response) return authorization;
  try {
    const userId = getUserId(context.request);
    const { results = [] } = await context.env.DB.prepare(
      'SELECT user_id FROM editor_profiles WHERE user_id = ? LIMIT 1',
    )
      .bind(userId)
      .all();
    if (results.length === 0) {
      return Response.json({ error: 'Rédacteur introuvable.' }, { status: 404 });
    }
    await context.env.DB.prepare('DELETE FROM editor_profiles WHERE user_id = ?')
      .bind(userId)
      .run();
    return Response.json({ success: true });
  } catch (error) {
    console.error('Échec de suppression du profil rédacteur dans D1', error);
    return Response.json({ error: 'Impossible de supprimer le rédacteur.' }, { status: 500 });
  }
};
