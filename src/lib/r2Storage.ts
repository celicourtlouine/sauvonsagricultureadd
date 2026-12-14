const PUBLIC_MEDIA_URL = 'https://media.sauvagri.com';

interface UploadResponse {
  key?: unknown;
  error?: unknown;
}

export const resolveR2ImageUrl = (path: string | null | undefined): string | null => {
  if (!path) return null;
  const key = path.startsWith('r2:') ? path.slice(3) : path;
  if (!key || key.startsWith('/') || key.split('/').some((part) => part === '..')) return null;
  return `${PUBLIC_MEDIA_URL}/${key.split('/').map(encodeURIComponent).join('/')}`;
};

export async function uploadImageToR2(file: File, folder: string): Promise<string> {
  const form = new FormData();
  form.set('file', file);
  form.set('folder', folder);

  const response = await fetch('/api/upload', { method: 'POST', body: form });
  let payload: UploadResponse | null = null;
  try {
    payload = (await response.json()) as UploadResponse;
  } catch {
    if (response.ok) throw new Error('Réponse invalide du service d’upload.');
  }

  if (!response.ok) {
    throw new Error(
      typeof payload?.error === 'string' ? payload.error : `Échec de l’upload (${response.status}).`,
    );
  }
  if (typeof payload?.key !== 'string' || !payload.key.startsWith('r2:')) {
    throw new Error('La réponse d’upload ne contient pas de clé R2 valide.');
  }

  return payload.key;
}

export async function deleteImageFromR2(path: string): Promise<void> {
  const response = await fetch(`/api/upload?key=${encodeURIComponent(path)}`, {
    method: 'DELETE',
  });
  if (!response.ok) {
    let message = '';
    try {
      const payload = (await response.json()) as { error?: unknown };
      message = typeof payload.error === 'string' ? payload.error : '';
    } catch {
      message = '';
    }
    throw new Error(message || `Échec de suppression (${response.status}).`);
  }
}
