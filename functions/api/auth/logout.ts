import {
  AuthEnv,
  expiredSessionCookie,
  getAuthenticatedSession,
  isSameOriginRequest,
  revokeSession,
} from '../../_auth';
import type { PagesFunction } from '../../_types';

export const onRequestPost: PagesFunction<AuthEnv> = async (context) => {
  if (!isSameOriginRequest(context.request)) {
    return Response.json({ error: 'Origine de requête invalide.' }, { status: 403 });
  }

  try {
    const session = await getAuthenticatedSession(context.request, context.env.DB);
    if (session) await revokeSession(context.env.DB, session.tokenHash);

    return Response.json(
      { success: true },
      {
        headers: {
          'Cache-Control': 'no-store',
          'Set-Cookie': expiredSessionCookie(context.request),
        },
      },
    );
  } catch (error) {
    console.error('Échec de fermeture de la session D1', error);
    return Response.json({ error: 'Impossible de fermer la session.' }, { status: 500 });
  }
};
