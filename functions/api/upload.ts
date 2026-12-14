import { isSameOriginRequest, requireApprovedEditor } from '../_auth';
import type { AuthEnv } from '../_auth';
import type { PagesFunction } from '../_types';

interface R2BucketBinding {
  put(
    key: string,
    value: ArrayBuffer,
    options: { httpMetadata: { contentType: string } },
  ): Promise<unknown>;
  delete(key: string): Promise<void>;
}

interface Env extends AuthEnv {
  BUCKET: R2BucketBinding;
  PUBLIC_MEDIA_URL?: string;
}

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const FILE_TYPES: Record<string, { extension: string; signature: (bytes: Uint8Array) => boolean }> = {
  'image/jpeg': {
    extension: 'jpg',
    signature: (bytes) => bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff,
  },
  'image/png': {
    extension: 'png',
    signature: (bytes) =>
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a,
  },
  'image/webp': {
    extension: 'webp',
    signature: (bytes) =>
      String.fromCharCode(...bytes.slice(0, 4)) === 'RIFF' &&
      String.fromCharCode(...bytes.slice(8, 12)) === 'WEBP',
  },
};

const ALLOWED_FOLDERS = new Set([
  'articles/covers',
  'articles/gallery',
  'about/header',
  'about/team',
  'about/donate',
]);

const errorResponse = (error: string, status: number): Response =>
  Response.json({ error }, { status });

const mediaUrl = (env: Env, key: string): string =>
  `${(env.PUBLIC_MEDIA_URL || 'https://media.sauvagri.com').replace(/\/$/, '')}/${key}`;

const isAllowedR2Key = (key: string): boolean =>
  /^r2:(articles\/covers|articles\/gallery|about\/header|about\/team|about\/donate)\/[0-9a-f-]{36}\.(jpg|png|webp)$/i.test(
    key,
  );

export const onRequestPost: PagesFunction<Env> = async (context) => {
  if (!isSameOriginRequest(context.request)) {
    return errorResponse('Origine de requête invalide.', 403);
  }
  const authorization = await requireApprovedEditor(context);
  if (authorization instanceof Response) return authorization;

  let form: FormData;
  try {
    form = await context.request.formData();
  } catch {
    return errorResponse('Formulaire invalide.', 400);
  }

  const file = form.get('file');
  const folder = form.get('folder');
  if (!(file instanceof File) || typeof folder !== 'string' || !ALLOWED_FOLDERS.has(folder)) {
    return errorResponse('Fichier ou dossier invalide.', 400);
  }
  if (file.size === 0 || file.size > MAX_FILE_SIZE) {
    return errorResponse('Image vide ou trop volumineuse (maximum 5 Mo).', 413);
  }

  const fileType = FILE_TYPES[file.type];
  if (!fileType) return errorResponse('Format accepté : JPEG, PNG ou WebP.', 415);

  const imageData = await file.arrayBuffer();
  if (!fileType.signature(new Uint8Array(imageData))) {
    return errorResponse('Le contenu ne correspond pas au format annoncé.', 415);
  }

  const key = `${folder}/${crypto.randomUUID()}.${fileType.extension}`;
  try {
    await context.env.BUCKET.put(key, imageData, {
      httpMetadata: { contentType: file.type },
    });
  } catch (error) {
    console.error('Échec de l’upload R2', error);
    return errorResponse('Échec de l’upload.', 500);
  }

  return Response.json({ key: `r2:${key}`, url: mediaUrl(context.env, key) });
};

export const onRequestDelete: PagesFunction<Env> = async (context) => {
  if (!isSameOriginRequest(context.request)) {
    return errorResponse('Origine de requête invalide.', 403);
  }
  const authorization = await requireApprovedEditor(context);
  if (authorization instanceof Response) return authorization;

  const key = new URL(context.request.url).searchParams.get('key') ?? '';
  if (!isAllowedR2Key(key)) return errorResponse('Clé R2 invalide.', 400);

  try {
    await context.env.BUCKET.delete(key.slice(3));
    return Response.json({ success: true });
  } catch (error) {
    console.error('Échec de suppression R2', error);
    return errorResponse('Échec de suppression du fichier.', 500);
  }
};
