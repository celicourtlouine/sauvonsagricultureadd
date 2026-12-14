import { isSameOriginRequest, requireChiefEditor } from '../_auth';
import type { D1Database, PagesFunction } from '../_types';

interface Env {
  DB: D1Database;
}

export const onRequestGet: PagesFunction<Env> = async (context) => {
  const authorization = await requireChiefEditor(context);
  if (authorization instanceof Response) return authorization;
  try {
    const { results = [] } = await context.env.DB.prepare(
      `SELECT user_id, email, full_name, role, status, created_at, approved_at
       FROM editor_profiles ORDER BY created_at DESC`,
    ).all();
    return Response.json({ data: results });
  } catch (error) {
    console.error('Échec de lecture des profils rédacteurs dans D1', error);
    return Response.json({ error: 'Impossible de charger les rédacteurs.' }, { status: 500 });
  }
};
