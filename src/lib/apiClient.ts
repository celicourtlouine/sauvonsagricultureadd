interface ApiError {
  error?: unknown;
}

interface ApiRequestOptions {
  method?: string;
  headers?: Record<string, string>;
  body?: string;
}

export async function requestApi<T>(url: string, options?: ApiRequestOptions): Promise<T> {
  const response = await fetch(url, {
    ...options,
    credentials: 'same-origin',
  });
  let payload: unknown = null;

  try {
    payload = await response.json();
  } catch {
    if (response.ok) throw new Error('Réponse API invalide.');
  }

  if (!response.ok) {
    const error = payload && typeof payload === 'object'
      ? (payload as ApiError).error
      : null;
    throw new Error(
      typeof error === 'string' ? error : `Erreur API (${response.status}).`,
    );
  }

  if (payload === null) throw new Error('Réponse API invalide.');
  return payload as T;
}
