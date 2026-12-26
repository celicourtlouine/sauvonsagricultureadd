export interface D1Session {
  user: {
    id: string;
    email: string;
    user_metadata: { full_name: string };
  };
}

export interface D1EditorProfile {
  user_id: string;
  email: string;
  full_name: string;
  role: 'redacteur' | 'chef';
  status: 'pending' | 'approved' | 'blocked';
}

interface ApiResponse<T> {
  session?: T | null;
  profile?: D1EditorProfile | null;
  error?: string;
}

const AUTH_CHANGE_EVENT = 'sla:d1-auth-change';

async function request<T>(
  url: string,
  init?: { method?: string; headers?: Record<string, string>; body?: string },
): Promise<T> {
  const response = await fetch(url, { ...init, credentials: 'same-origin' });
  let payload: ApiResponse<T> | null = null;
  try {
    payload = (await response.json()) as ApiResponse<T>;
  } catch {
    if (response.ok) throw new Error('Réponse d’authentification invalide.');
  }

  if (!response.ok) {
    throw new Error(payload?.error || `Erreur d’authentification (${response.status}).`);
  }

  if (!payload) throw new Error('Réponse d’authentification invalide.');
  return payload as T;
}

const postJson = (body?: Record<string, string | boolean>) => ({
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  ...(body ? { body: JSON.stringify(body) } : {}),
});

const publishAuthChange = () => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
  }
};

export function subscribeToD1AuthChanges(listener: () => void): () => void {
  if (typeof window === 'undefined') return () => undefined;
  window.addEventListener(AUTH_CHANGE_EVENT, listener);
  return () => window.removeEventListener(AUTH_CHANGE_EVENT, listener);
}

export async function getD1Session(): Promise<D1Session | null> {
  const payload = await request<ApiResponse<D1Session>>('/api/auth/session');
  return payload.session ?? null;
}

export async function getD1EditorSession(): Promise<{
  session: D1Session;
  profile: D1EditorProfile | null;
}> {
  const payload = await request<ApiResponse<D1Session>>('/api/auth/editor-session');
  if (!payload.session) throw new Error('Session rédaction invalide.');
  return { session: payload.session, profile: payload.profile ?? null };
}

export async function hasApprovedEditorSession(): Promise<boolean> {
  const session = await getD1Session();
  if (!session) return false;

  const editor = await getD1EditorSession();
  return (
    editor.session.user.id === session.user.id &&
    editor.profile?.user_id === session.user.id &&
    editor.profile.status === 'approved' &&
    (editor.profile.role === 'redacteur' || editor.profile.role === 'chef')
  );
}

export async function registerWithD1(
  email: string,
  password: string,
  fullName: string,
): Promise<D1Session> {
  const payload = await request<ApiResponse<D1Session>>(
    '/api/auth/register',
    postJson({ email, password, fullName }),
  );
  if (!payload.session) throw new Error('Inscription invalide.');
  publishAuthChange();
  return payload.session;
}

export async function signInWithD1(email: string, password: string, editorial = false): Promise<D1Session> {
  const payload = await request<ApiResponse<D1Session>>(
    '/api/auth/login',
    postJson(editorial ? { email, password, editorial: true } : { email, password }),
  );
  if (!payload.session) throw new Error('Connexion invalide.');
  publishAuthChange();
  return payload.session;
}

export async function signOutFromD1(): Promise<void> {
  await request<ApiResponse<{ success: boolean }>>('/api/auth/logout', postJson());
  publishAuthChange();
}
