import { isSameOriginRequest, requireApprovedEditor } from '../_auth';
import type { D1Database, D1Row, PagesFunction } from '../_types';

interface Env {
  DB: D1Database;
}

export const onRequestGet: PagesFunction<Env> = async (context) => {
  try {
    const url = new URL(context.request.url);
    const editorMode = url.searchParams.get('editor') === 'true';
    let editorId: string | null = null;
    let isChief = false;
    if (editorMode) {
      const authorization = await requireApprovedEditor(context);
      if (authorization instanceof Response) return authorization;
      editorId = authorization.user.id;
      isChief = authorization.profile.role === 'chef';
    }

    const conditions = editorMode ? [] : ["status = 'published'"];
    const values: string[] = [];
    if (editorMode && !isChief) {
      conditions.push('author_id = ?');
      values.push(editorId ?? '');
    }
    const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const orderBy = editorMode ? 'updated_at DESC' : 'published_at DESC';
    const { results = [] } = await context.env.DB.prepare(
      `SELECT * FROM videos ${where} ORDER BY ${orderBy} LIMIT 200`,
    )
      .bind(...values)
      .all();

    return Response.json({ data: results });
  } catch (error) {
    console.error('Échec de lecture des vidéos dans D1', error);
    return Response.json({ error: 'Impossible de charger les vidéos.' }, { status: 500 });
  }
};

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

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const parseVideoInput = (body: unknown): VideoInput => {
  if (!isRecord(body)) throw new Error('Données de vidéo invalides.');
  const youtubeId = typeof body.youtube_id === 'string' ? body.youtube_id.trim() : '';
  if (!/^[A-Za-z0-9_-]{11}$/.test(youtubeId)) throw new Error('Identifiant YouTube invalide.');

  const text = (value: unknown, field: string, limit: number, optional = false): string | null => {
    if (optional && (value === null || value === undefined || value === '')) return null;
    if (typeof value !== 'string' || (!optional && !value.trim()) || value.length > limit) {
      throw new Error(`Champ ${field} invalide.`);
    }
    return value.trim();
  };
  if (body.status !== 'draft' && body.status !== 'published') {
    throw new Error('Statut de vidéo invalide.');
  }
  const publishedAt = typeof body.published_at === 'string' ? new Date(body.published_at) : new Date();
  if (Number.isNaN(publishedAt.getTime())) throw new Error('Date de publication invalide.');

  return {
    youtube_id: youtubeId,
    youtube_url:
      text(body.youtube_url, 'youtube_url', 2_000, true) ??
      `https://www.youtube.com/watch?v=${youtubeId}`,
    title_fr: text(body.title_fr, 'title_fr', 240) as string,
    title_en: text(body.title_en, 'title_en', 240, true),
    description_fr: text(body.description_fr, 'description_fr', 20_000, true) ?? '',
    description_en: text(body.description_en, 'description_en', 20_000, true),
    author: text(body.author, 'author', 160, true) ?? '',
    status: body.status,
    published_at: publishedAt.toISOString(),
  };
};

const getVideo = async (db: D1Database, id: string): Promise<D1Row | null> => {
  const { results = [] } = await db
    .prepare('SELECT * FROM videos WHERE id = ? LIMIT 1')
    .bind(id)
    .all();
  return results[0] ?? null;
};

export const onRequestPost: PagesFunction<Env> = async (context) => {
  if (!isSameOriginRequest(context.request)) {
    return Response.json({ error: 'Origine de requête invalide.' }, { status: 403 });
  }
  const authorization = await requireApprovedEditor(context);
  if (authorization instanceof Response) return authorization;

  let video: VideoInput;
  try {
    video = parseVideoInput(await context.request.json());
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : 'Données de vidéo invalides.' },
      { status: 400 },
    );
  }

  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  try {
    await context.env.DB.prepare(
      `INSERT INTO videos (
        id, youtube_id, youtube_url, title_fr, title_en, description_fr,
        description_en, author, status, published_at, author_id, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
      .bind(
        id,
        video.youtube_id,
        video.youtube_url,
        video.title_fr,
        video.title_en,
        video.description_fr,
        video.description_en,
        video.author,
        video.status,
        video.published_at,
        authorization.user.id,
        now,
        now,
      )
      .run();
    const row = await getVideo(context.env.DB, id);
    if (!row) throw new Error('Vidéo créée mais impossible à relire.');
    return Response.json({ data: row }, { status: 201 });
  } catch (error) {
    console.error('Échec de création de la vidéo dans D1', error);
    return Response.json({ error: 'Impossible de créer la vidéo.' }, { status: 500 });
  }
};
