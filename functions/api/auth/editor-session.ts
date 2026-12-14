import {
  AuthEnv,
  getAuthenticatedSession,
  getEditorProfile,
  toPublicSession,
} from '../../_auth';
import type { PagesFunction } from '../../_types';

export const onRequestGet: PagesFunction<AuthEnv> = async (context) => {
  try {
    const session = await getAuthenticatedSession(context.request, context.env.DB);
    if (!session) {
      return Response.json({ error: 'Authentification requise.' }, { status: 401 });
    }

    let profile = await getEditorProfile(context.env.DB, session.user);
    if (!profile) {
      await context.env.DB.prepare(
        `INSERT OR IGNORE INTO editor_profiles
         (user_id, email, full_name, role, status, created_at)
         VALUES (?, ?, ?, 'redacteur', 'pending', ?)`,
      )
        .bind(
          session.user.id,
          session.user.email,
          session.user.full_name,
          new Date().toISOString(),
        )
        .run();
      profile = await getEditorProfile(context.env.DB, session.user);
    }

    return Response.json(
      {
        session: toPublicSession(session.user),
        profile,
      },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  } catch (error) {
    console.error('Échec de lecture du profil rédaction D1', error);
    return Response.json({ error: 'Impossible de charger le profil rédaction.' }, { status: 500 });
  }
};
