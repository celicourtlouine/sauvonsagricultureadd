import {
  AuthEnv,
  createSession,
  hashPassword,
  isSameOriginRequest,
  sessionCookie,
  toPublicSession,
} from '../../_auth';
import type { PagesFunction } from '../../_types';

interface RegisterBody {
  email?: unknown;
  password?: unknown;
  fullName?: unknown;
}

export const onRequestPost: PagesFunction<AuthEnv> = async (context) => {
  if (!isSameOriginRequest(context.request)) {
    return Response.json({ error: 'Origine de requête invalide.' }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await context.request.json();
  } catch {
    return Response.json({ error: 'Corps JSON invalide.' }, { status: 400 });
  }

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return Response.json({ error: 'Données d’inscription invalides.' }, { status: 400 });
  }

  const { email: rawEmail, password, fullName } = body as RegisterBody;
  const email = typeof rawEmail === 'string' ? rawEmail.trim().toLowerCase() : '';
  const name = typeof fullName === 'string' ? fullName.trim() : '';
  if (
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    typeof password !== 'string' ||
    password.length < 8 ||
    password.length > 128 ||
    !name ||
    name.length > 100
  ) {
    return Response.json(
      { error: 'Vérifiez votre nom, votre courriel et votre mot de passe (8 caractères minimum).' },
      { status: 400 },
    );
  }

  try {
    const { results = [] } = await context.env.DB.prepare(
      'SELECT id FROM users WHERE email = ? LIMIT 1',
    )
      .bind(email)
      .all();
    if (results.length > 0) {
      return Response.json({ error: 'EMAIL_EXISTS' }, { status: 409 });
    }

    const userId = crypto.randomUUID();
    const now = new Date().toISOString();
    const [firstName, ...lastNameParts] = name.split(/\s+/);
    const passwordHash = await hashPassword(password);

    await context.env.DB.batch([
      context.env.DB.prepare(
        'INSERT INTO users (id, email, password_hash, email_verified, created_at, updated_at) VALUES (?, ?, ?, 0, ?, ?)',
      ).bind(userId, email, passwordHash, now, now),
      context.env.DB.prepare(
        'INSERT INTO user_profiles (id, first_name, last_name, primary_role, newsletter_subscribed, created_at, updated_at) VALUES (?, ?, ?, ?, 0, ?, ?)',
      ).bind(userId, firstName, lastNameParts.join(' ') || null, 'reader', now, now),
      context.env.DB.prepare(
        "INSERT INTO user_roles (id, user_id, role, is_verified, created_at) VALUES (?, ?, 'reader', 0, ?)",
      ).bind(crypto.randomUUID(), userId, now),
    ]);

    const { token } = await createSession(context.env.DB, userId);
    return Response.json(
      { session: toPublicSession({ id: userId, email, full_name: name }) },
      {
        status: 201,
        headers: {
          'Cache-Control': 'no-store',
          'Set-Cookie': sessionCookie(context.request, token),
        },
      },
    );
  } catch (error) {
    console.error('Échec de création du compte D1', error);
    return Response.json({ error: 'Impossible de créer le compte.' }, { status: 500 });
  }
};
