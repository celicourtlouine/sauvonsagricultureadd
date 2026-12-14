import { isSameOriginRequest, requireApprovedEditor } from '../../_auth';
import type { D1Database, D1Row, PagesFunction } from '../../_types';

interface Env {
  DB: D1Database;
}

interface VideoInput {
  youtube_id: string;
  youtube_url: string;
  title_fr: string;
  title_en: string | null;
  description_fr: string;
  description_en: string | null;
  author: string;
  status: 'draft' | 'published';
  published_at: string;
}

const getId = (request: Request): string =>
  decodeURIComponent(new URL(request.url).pathname.split('/').pop() ?? '');

const getVideo = async (db: D1Database, id: string): Promise<D1Row | null> => {
  const { results = [] } = await db
    .prepare('SELECT * FROM videos WHERE id = ? LIMIT 1')
    .bind(id)
    .all();
  return results[0] ?? null;
};

const canEdit = (row: D1Row, userId: string, role: 'redacteur' | 'chef'): boolean =>
  role === 'chef' || row.author_id === userId;

export const onRequestGet: PagesFunction<Env> = async (context) => {
  const authorization = await requireApprovedEditor(context);
  if (authorization instanceof Response) return authorization;
  try {
    const row = await getVideo(context.env.DB, getId(context.request));
    if (!row) return Response.json({ data: null });
    if (!canEdit(row, authorization.user.id, authorization.profile.role)) {
      return Response.json({ error: 'Accès à cette vidéo interdit.' }, { status: 403 });
    }
    return Response.json({ data: row });
  } catch (error) {
    console.error('Échec de lecture de la vidéo dans D1', error);
    return Response.json({ error: 'Impossible de charger la vidéo.' }, { status: 500 });
  }
};

export const onRequestPut: PagesFunction<Env> = async (context) => {
  if (!isSameOriginRequest(context.request)) {
    return Response.json({ error: 'Origine de requête invalide.' }, { status: 403 });
  }
  const authorization = await requireApprovedEditor(context);
  if (authorization instanceof Response) return authorization;

  let body: Record<string, unknown>;
  try {
    const value: unknown = await context.request.json();
    if (typeof value !== 'object' || value === null || Array.isArray(value)) {
      return Response.json({ error: 'Données de vidéo invalides.' }, { status: 400 });
    }
    body = value as Record<string, unknown>;
  } catch {
    return Response.json({ error: 'Données JSON invalides.' }, { status: 400 });
  }

  let video: VideoInput;
  try {
    const youtubeId = typeof body.youtube_id === 'string' ? body.youtube_id.trim() : '';
    const requiredText = (value: unknown, field: string, limit: number): string => {
      if (typeof value !== 'string' || !value.trim() || value.length > limit) {
        throw new Error(`Champ ${field} invalide.`);
      }
      return value.trim();
    };
    const optionalText = (value: unknown, field: string, limit: number): string | null => {
      if (value === null || value === undefined || value === '') return null;
      if (typeof value !== 'string' || value.length > limit) {
        throw new Error(`Champ ${field} invalide.`);
      }
      return value.trim();
    };
    const date = typeof body.published_at === 'string' ? new Date(body.published_at) : new Date();
    if (
      !/^[A-Za-z0-9_-]{11}$/.test(youtubeId) ||
      (body.status !== 'draft' && body.status !== 'published') ||
      Number.isNaN(date.getTime())
    ) {
      throw new Error('Données de vidéo invalides.');
    }
    video = {
      youtube_id: youtubeId,
      youtube_url:
        optionalText(body.youtube_url, 'youtube_url', 2_000) ??
        `https://www.youtube.com/watch?v=${youtubeId}`,
      title_fr: requiredText(body.title_fr, 'title_fr', 240),
      title_en: optionalText(body.title_en, 'title_en', 240),
      description_fr: optionalText(body.description_fr, 'description_fr', 20_000) ?? '',
      description_en: optionalText(body.description_en, 'description_en', 20_000),
      author: optionalText(body.author, 'author', 160) ?? '',
      status: body.status,
      published_at: date.toISOString(),
    };
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : 'Données de vidéo invalides.' },
      { status: 400 },
    );
  }

  try {
    const id = getId(context.request);
    const existing = await getVideo(context.env.DB, id);
    if (!existing) return Response.json({ error: 'Vidéo introuvable.' }, { status: 404 });
    if (!canEdit(existing, authorization.user.id, authorization.profile.role)) {
      return Response.json({ error: 'Modification de cette vidéo interdite.' }, { status: 403 });
    }
    await context.env.DB.prepare(
      `UPDATE videos SET youtube_id = ?, youtube_url = ?, title_fr = ?, title_en = ?,
        description_fr = ?, description_en = ?, author = ?, status = ?, published_at = ?,
        updated_at = ? WHERE id = ?`,
    )
      .bind(
        video.youtube_id,
        video.youtube_url,
        video.title_fr,
        video.title_en,
        video.description_fr,
        video.description_en,
        video.author,
        video.status,
        video.published_at,
        new Date().toISOString(),
        id,
      )
      .run();
    const row = await getVideo(context.env.DB, id);
    if (!row) return Response.json({ error: 'Vidéo introuvable.' }, { status: 404 });
    return Response.json({ data: row });
  } catch (error) {
    console.error('Échec de mise à jour de la vidéo dans D1', error);
    return Response.json({ error: 'Impossible de modifier la vidéo.' }, { status: 500 });
  }
};

export const onRequestDelete: PagesFunction<Env> = async (context) => {
  if (!isSameOriginRequest(context.request)) {
    return Response.json({ error: 'Origine de requête invalide.' }, { status: 403 });
  }
  const authorization = await requireApprovedEditor(context);
  if (authorization instanceof Response) return authorization;
  try {
    const id = getId(context.request);
    const row = await getVideo(context.env.DB, id);
    if (!row) return Response.json({ error: 'Vidéo introuvable.' }, { status: 404 });
    if (!canEdit(row, authorization.user.id, authorization.profile.role)) {
      return Response.json({ error: 'Suppression de cette vidéo interdite.' }, { status: 403 });
    }
    await context.env.DB.prepare('DELETE FROM videos WHERE id = ?').bind(id).run();
    return Response.json({ success: true });
  } catch (error) {
    console.error('Échec de suppression de la vidéo dans D1', error);
    return Response.json({ error: 'Impossible de supprimer la vidéo.' }, { status: 500 });
  }
};
