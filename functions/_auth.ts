import type { D1Database, D1Row, PagesContext } from './_types';

const SESSION_COOKIE = 'sla_session';
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 14;
const PASSWORD_ITERATIONS = 100_000;
const encoder = new TextEncoder();

export interface AuthUser {
  id: string;
  email: string;
  full_name: string;
}

export interface AuthSession {
  user: {
    id: string;
    email: string;
    user_metadata: { full_name: string };
  };
}

export interface EditorProfile {
  user_id: string;
  email: string;
  full_name: string;
  role: 'redacteur' | 'chef';
  status: 'pending' | 'approved' | 'blocked';
}

export interface AuthEnv {
  DB: D1Database;
}

export const toPublicSession = (user: AuthUser): AuthSession => ({
  user: {
    id: user.id,
    email: user.email,
    user_metadata: { full_name: user.full_name },
  },
});

export const isSameOriginRequest = (request: Request): boolean =>
  request.headers.get('Origin') === new URL(request.url).origin;

const toHex = (bytes: Uint8Array): string =>
  Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');

const fromHex = (hex: string) => {
  if (!/^(?:[0-9a-f]{2})+$/i.test(hex)) return new Uint8Array();
  return Uint8Array.from(hex.match(/.{2}/g) ?? [], (byte) => Number.parseInt(byte, 16));
};

const sha256 = async (value: string): Promise<string> =>
  toHex(new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(value))));

export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, [
    'deriveBits',
  ]);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: PASSWORD_ITERATIONS },
    key,
    256,
  );
  return `pbkdf2_sha256$${PASSWORD_ITERATIONS}$${toHex(salt)}$${toHex(new Uint8Array(bits))}`;
}

const equalBytes = (left: Uint8Array, right: Uint8Array): boolean => {
  if (left.length !== right.length) return false;
  let mismatch = 0;
  for (let index = 0; index < left.length; index += 1) mismatch |= left[index] ^ right[index];
  return mismatch === 0;
};

export async function verifyPassword(
  password: string,
  encoded: string | null,
): Promise<boolean> {
  const parts = encoded?.split('$') ?? [];
  const algorithm = parts[0];
  const iterations = Number.parseInt(parts[1] ?? '', 10);
  const salt = fromHex(parts[2] ?? '');
  const expected = fromHex(parts[3] ?? '');
  const validFormat =
    algorithm === 'pbkdf2_sha256' &&
    Number.isInteger(iterations) &&
    iterations >= 100_000 &&
    iterations <= 500_000 &&
    salt.length === 16 &&
    expected.length === 32;

  const candidateSalt = validFormat ? salt : new Uint8Array(16);
  const candidateIterations = validFormat ? iterations : PASSWORD_ITERATIONS;
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, [
    'deriveBits',
  ]);
  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      hash: 'SHA-256',
      salt: candidateSalt,
      iterations: candidateIterations,
    },
    key,
    256,
  );

  return Boolean(encoded && validFormat && equalBytes(new Uint8Array(bits), expected));
}

const getCookieValue = (request: Request): string | null => {
  const cookie = request.headers.get('Cookie');
  if (!cookie) return null;

  const prefix = `${SESSION_COOKIE}=`;
  const entry = cookie.split(';').map((part) => part.trim()).find((part) => part.startsWith(prefix));
  const value = entry?.slice(prefix.length);
  return value && /^[0-9a-f]{64}$/.test(value) ? value : null;
};

export const sessionCookie = (request: Request, token: string): string => {
  const secure = new URL(request.url).protocol === 'https:' ? '; Secure' : '';
  return `${SESSION_COOKIE}=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${SESSION_TTL_SECONDS}${secure}`;
};

export const expiredSessionCookie = (request: Request): string => {
  const secure = new URL(request.url).protocol === 'https:' ? '; Secure' : '';
  return `${SESSION_COOKIE}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0${secure}`;
};

export async function createSession(
  db: D1Database,
  userId: string,
): Promise<{ token: string; tokenHash: string }> {
  const token = toHex(crypto.getRandomValues(new Uint8Array(32)));
  const tokenHash = await sha256(token);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + SESSION_TTL_SECONDS * 1000).toISOString();

  await db
    .prepare(
      'INSERT INTO auth_sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)',
    )
    .bind(tokenHash, userId, expiresAt, now.toISOString())
    .run();

  return { token, tokenHash };
}

export async function getAuthenticatedSession(
  request: Request,
  db: D1Database,
): Promise<{ user: AuthUser; tokenHash: string } | null> {
  const token = getCookieValue(request);
  if (!token) return null;

  const tokenHash = await sha256(token);
  const { results = [] } = await db
    .prepare(
      `SELECT users.id, users.email,
              TRIM(COALESCE(user_profiles.first_name, '') || ' ' ||
                   COALESCE(user_profiles.last_name, '')) AS full_name
       FROM auth_sessions
       JOIN users ON users.id = auth_sessions.user_id
       LEFT JOIN user_profiles ON user_profiles.id = users.id
       WHERE auth_sessions.token_hash = ? AND auth_sessions.expires_at > ?
       LIMIT 1`,
    )
    .bind(tokenHash, new Date().toISOString())
    .all();

  const row: D1Row | undefined = results[0];
  if (!row || typeof row.id !== 'string' || typeof row.email !== 'string') return null;

  return {
    user: {
      id: row.id,
      email: row.email,
      full_name: typeof row.full_name === 'string' ? row.full_name : '',
    },
    tokenHash,
  };
}

export async function revokeSession(db: D1Database, tokenHash: string): Promise<void> {
  await db.prepare('DELETE FROM auth_sessions WHERE token_hash = ?').bind(tokenHash).run();
}

export async function getEditorProfile(
  db: D1Database,
  user: AuthUser,
): Promise<EditorProfile | null> {
  const { results = [] } = await db
    .prepare(
      `SELECT user_id, email, full_name, role, status
       FROM editor_profiles WHERE user_id = ? LIMIT 1`,
    )
    .bind(user.id)
    .all();

  const row = results[0];
  if (
    !row ||
    typeof row.user_id !== 'string' ||
    typeof row.email !== 'string' ||
    typeof row.full_name !== 'string' ||
    (row.role !== 'redacteur' && row.role !== 'chef') ||
    (row.status !== 'pending' && row.status !== 'approved' && row.status !== 'blocked')
  ) {
    return null;
  }

  return {
    user_id: row.user_id,
    email: row.email,
    full_name: row.full_name,
    role: row.role,
    status: row.status,
  };
}

export async function requireApprovedEditor(
  context: PagesContext<AuthEnv>,
): Promise<{ user: AuthUser; profile: EditorProfile } | Response> {
  const session = await getAuthenticatedSession(context.request, context.env.DB);
  if (!session) return Response.json({ error: 'Authentification requise.' }, { status: 401 });

  const profile = await getEditorProfile(context.env.DB, session.user);
  if (!profile || profile.status !== 'approved') {
    return Response.json({ error: 'Accès rédaction non autorisé.' }, { status: 403 });
  }

  return { user: session.user, profile };
}

export async function requireChiefEditor(
  context: PagesContext<AuthEnv>,
): Promise<{ user: AuthUser; profile: EditorProfile } | Response> {
  const authorization = await requireApprovedEditor(context);
  if (authorization instanceof Response) return authorization;
  if (authorization.profile.role !== 'chef') {
    return Response.json({ error: 'Accès chef de rédaction requis.' }, { status: 403 });
  }
  return authorization;
}
