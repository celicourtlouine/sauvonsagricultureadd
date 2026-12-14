import { AuthEnv, getAuthenticatedSession, toPublicSession } from '../../_auth';
import type { PagesFunction } from '../../_types';

export const onRequestGet: PagesFunction<AuthEnv> = async (context) => {
  try {
    const session = await getAuthenticatedSession(context.request, context.env.DB);
    return Response.json(
      { session: session ? toPublicSession(session.user) : null },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  } catch (error) {
    console.error('Échec de lecture de la session D1', error);
    return Response.json({ error: 'Impossible de vérifier la session.' }, { status: 500 });
  }
};
