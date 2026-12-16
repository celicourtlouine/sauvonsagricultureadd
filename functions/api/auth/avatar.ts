import { getAuthenticatedSession, isSameOriginRequest } from '../../_auth';
import type { AuthEnv } from '../../_auth';
import { IMAGE_TYPES, MAX_IMAGE_SIZE } from '../../_image';
import type { PagesFunction } from '../../_types';

interface Env extends AuthEnv {
  AVATARS: {
    put(key: string, value: ArrayBuffer, options: { httpMetadata: { contentType: string } }): Promise<unknown>;
    get(key: string): Promise<{ body: ReadableStream; httpMetadata?: { contentType?: string } } | null>;
    delete(key: string): Promise<void>;
  };
}

const privateKey = (value: unknown): string | null =>
  typeof value === 'string' && /^private-avatar:avatars\/[0-9a-f-]{36}\.(jpg|png|webp)$/i.test(value)
    ? value.slice('private-avatar:'.length)
    : null;

async function getAvatar(env: Env, userId: string): Promise<string | null> {
  const { results } = await env.DB.prepare('SELECT avatar_url FROM user_profiles WHERE id = ? LIMIT 1')
    .bind(userId).all();
  if (!results.length) throw new Error('Profil utilisateur introuvable.');
  const value = results[0].avatar_url;
  if (typeof value === 'string') return value;
  if (value === null) return null;
  throw new Error('Photo de profil invalide.');
}

async function updateAvatar(env: Env, userId: string, previous: string | null, next: string | null): Promise<boolean> {
  const { results } = await env.DB.prepare(
    "UPDATE user_profiles SET avatar_url = ?, updated_at = datetime('now') WHERE id = ? AND avatar_url IS ? RETURNING id",
  ).bind(next, userId, previous).all();
  return results.length === 1;
}

async function deleteOldAvatar(env: Env, previous: string | null): Promise<void> {
  const key = privateKey(previous);
  if (!key) return;
  try {
    await env.AVATARS.delete(key);
  } catch (error) {
    console.error('Échec de suppression de l’ancienne photo de profil R2', error);
  }
}

export const onRequestGet: PagesFunction<Env> = async (context) => {
  try {
    const session = await getAuthenticatedSession(context.request, context.env.DB);
    if (!session) return Response.json({ error: 'Authentification requise.' }, { status: 401 });
    const key = privateKey(await getAvatar(context.env, session.user.id));
    if (!new URL(context.request.url).searchParams.has('image')) {
      return Response.json({ hasAvatar: Boolean(key) }, { headers: { 'Cache-Control': 'no-store' } });
    }
    if (!key) return Response.json({ error: 'Photo introuvable.' }, { status: 404 });
    const object = await context.env.AVATARS.get(key);
    if (!object) {
      console.error('Photo de profil absente du stockage R2');
      return Response.json({ error: 'Photo introuvable.' }, { status: 404 });
    }
    return new Response(object.body, {
      headers: {
        'Content-Type': object.httpMetadata?.contentType || 'application/octet-stream',
        'Cache-Control': 'private, no-store',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (error) {
    console.error('Échec de lecture de la photo de profil', error);
    return Response.json({ error: 'Impossible de charger la photo de profil.' }, { status: 500 });
  }
};

export const onRequestPost: PagesFunction<Env> = async (context) => {
  if (!isSameOriginRequest(context.request)) {
    return Response.json({ error: 'Origine de requête invalide.' }, { status: 403 });
  }
  try {
    const session = await getAuthenticatedSession(context.request, context.env.DB);
    if (!session) return Response.json({ error: 'Authentification requise.' }, { status: 401 });
    let form: FormData;
    try {
      form = await context.request.formData();
    } catch {
      return Response.json({ error: 'Formulaire invalide.' }, { status: 400 });
    }
    const file = form.get('file');
    if (!(file instanceof File)) return Response.json({ error: 'Fichier invalide.' }, { status: 400 });
    if (file.size === 0 || file.size > MAX_IMAGE_SIZE) {
      return Response.json({ error: 'Image vide ou trop volumineuse (maximum 5 Mo).' }, { status: 413 });
    }
    const type = IMAGE_TYPES[file.type];
    if (!type) return Response.json({ error: 'Format accepté : JPEG, PNG ou WebP.' }, { status: 415 });
    const bytes = await file.arrayBuffer();
    if (!type.signature(new Uint8Array(bytes))) {
      return Response.json({ error: 'Le contenu ne correspond pas au format annoncé.' }, { status: 415 });
    }
    const previous = await getAvatar(context.env, session.user.id);
    const key = `avatars/${crypto.randomUUID()}.${type.extension}`;
    await context.env.AVATARS.put(key, bytes, { httpMetadata: { contentType: file.type } });
    let updated: boolean;
    try {
      updated = await updateAvatar(context.env, session.user.id, previous, `private-avatar:${key}`);
    } catch (error) {
      await deleteOldAvatar(context.env, `private-avatar:${key}`);
      throw error;
    }
    if (!updated) {
      await deleteOldAvatar(context.env, `private-avatar:${key}`);
      return Response.json({ error: 'La photo a été modifiée ailleurs. Réessayez.' }, { status: 409 });
    }
    await deleteOldAvatar(context.env, previous);
    return Response.json({ hasAvatar: true }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    console.error('Échec de mise à jour de la photo de profil', error);
    return Response.json({ error: 'Impossible d’enregistrer la photo de profil.' }, { status: 500 });
  }
};

export const onRequestDelete: PagesFunction<Env> = async (context) => {
  if (!isSameOriginRequest(context.request)) {
    return Response.json({ error: 'Origine de requête invalide.' }, { status: 403 });
  }
  try {
    const session = await getAuthenticatedSession(context.request, context.env.DB);
    if (!session) return Response.json({ error: 'Authentification requise.' }, { status: 401 });
    const previous = await getAvatar(context.env, session.user.id);
    if (!privateKey(previous)) return Response.json({ error: 'Photo introuvable.' }, { status: 404 });
    if (!(await updateAvatar(context.env, session.user.id, previous, null))) {
      return Response.json({ error: 'La photo a été modifiée ailleurs. Réessayez.' }, { status: 409 });
    }
    await deleteOldAvatar(context.env, previous);
    return Response.json({ hasAvatar: false }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    console.error('Échec de suppression de la photo de profil', error);
    return Response.json({ error: 'Impossible de supprimer la photo de profil.' }, { status: 500 });
  }
};
