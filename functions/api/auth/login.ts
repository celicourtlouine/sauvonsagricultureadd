import {
  AuthEnv,
  createSession,
  getEditorProfile,
  isSameOriginRequest,
  sessionCookie,
  toPublicSession,
  verifyPassword,
} from '../../_auth';
import type { D1Row, PagesFunction } from '../../_types';

interface LoginBody {
  email?: unknown;
  password?: unknown;
  editorial?: unknown;
}

const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 5;

const recordFailure = async (
  db: AuthEnv['DB'],
  email: string,
  previous: D1Row | undefined,
  now: Date,
): Promise<void> => {
  const previousWindow =
    typeof previous?.window_started_at === 'string'
      ? Date.parse(previous.window_started_at)
      : Number.NaN;
  const withinWindow = Number.isFinite(previousWindow) && now.getTime() - previousWindow < WINDOW_MS;
  const previousAttempts =
    typeof previous?.attempts === 'number' ? previous.attempts : Number.NaN;
  const attempts = withinWindow && Number.isInteger(previousAttempts)
    ? previousAttempts + 1
    : 1;
  const windowStartedAt =
    withinWindow && typeof previous?.window_started_at === 'string'
      ? previous.window_started_at
      : now.toISOString();
  const lockedUntil =
    attempts >= MAX_ATTEMPTS ? new Date(now.getTime() + WINDOW_MS).toISOString() : null;

  await db
    .prepare(
      `INSERT INTO auth_login_attempts (email, attempts, window_started_at, locked_until)
       VALUES (?, ?, ?, ?)
       ON CONFLICT(email) DO UPDATE SET
         attempts = excluded.attempts,
         window_started_at = excluded.window_started_at,
         locked_until = excluded.locked_until`,
    )
    .bind(email, attempts, windowStartedAt, lockedUntil)
    .run();
};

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
    return Response.json({ error: 'Données de connexion invalides.' }, { status: 400 });
  }

  const { email: rawEmail, password, editorial } = body as LoginBody;
  const email = typeof rawEmail === 'string' ? rawEmail.trim().toLowerCase() : '';
  if (
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    typeof password !== 'string' ||
    password.length < 1 ||
    password.length > 128
  ) {
    return Response.json({ error: 'INVALID_CREDENTIALS' }, { status: 401 });
  }

  try {
    const db = context.env.DB;
    const { results: attemptRows = [] } = await db
      .prepare('SELECT attempts, window_started_at, locked_until FROM auth_login_attempts WHERE email = ? LIMIT 1')
      .bind(email)
      .all();
    const attempt = attemptRows[0];
    const lockedUntil = typeof attempt?.locked_until === 'string'
      ? Date.parse(attempt.locked_until)
      : Number.NaN;
    if (Number.isFinite(lockedUntil) && lockedUntil > Date.now()) {
      return Response.json(
        { error: 'TOO_MANY_ATTEMPTS' },
        { status: 429 },
      );
    }

    const { results: userRows = [] } = await db
      .prepare('SELECT id, email, password_hash FROM users WHERE email = ? LIMIT 1')
      .bind(email)
      .all();
    const user = userRows[0];
    const passwordHash = typeof user?.password_hash === 'string' ? user.password_hash : null;
    const passwordValid = await verifyPassword(password, passwordHash);
    if (
      !user ||
      typeof user.id !== 'string' ||
      typeof user.email !== 'string' ||
      !passwordValid
    ) {
      await recordFailure(db, email, attempt, new Date());
      return Response.json({ error: 'INVALID_CREDENTIALS' }, { status: 401 });
    }

    await db.prepare('DELETE FROM auth_login_attempts WHERE email = ?').bind(email).run();
    if (editorial === true) {
      const editor = await getEditorProfile(db, { id: user.id, email: user.email, full_name: '' });
      if (!editor || editor.status !== 'approved') {
        return Response.json({ error: 'Accès rédaction non autorisé. Contactez l’administrateur.' }, { status: 403 });
      }
    }
    const { token } = await createSession(db, user.id);
    const { results: profileRows = [] } = await db
      .prepare('SELECT first_name, last_name FROM user_profiles WHERE id = ? LIMIT 1')
      .bind(user.id)
      .all();
    const profile = profileRows[0];
    const fullName = [profile?.first_name, profile?.last_name]
      .filter((part): part is string => typeof part === 'string' && part.trim().length > 0)
      .join(' ');

    return Response.json(
      {
        session: toPublicSession({
          id: user.id,
          email: user.email,
          full_name: fullName,
        }),
      },
      {
        headers: {
          'Cache-Control': 'no-store',
          'Set-Cookie': sessionCookie(context.request, token),
        },
      },
    );
  } catch (error) {
    console.error('Échec de connexion D1', error);
    return Response.json({ error: 'Impossible de se connecter.' }, { status: 500 });
  }
};
