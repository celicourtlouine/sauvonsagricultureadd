import { isSameOriginRequest, requireApprovedEditor } from '../../_auth';
import type { D1Row, PagesFunction } from '../../_types';

interface Env {
  DB: import('../../_types').D1Database;
}

interface ArticleInput {
  slug: string;
  section: string;
  title_fr: string;
  title_en: string | null;
  excerpt_fr: string;
  excerpt_en: string | null;
  body_fr: string;
  body_en: string | null;
  author: string;
  image_path: string | null;
  image_url: string | null;
  read_time: string;
  status: 'draft' | 'published';
  gallery: unknown[];
}

const ARTICLE_SECTIONS = new Set([
  'actualites',
  'entretiens',
  'explicatifs',
  'portraits',
  'economie',
  'environnement',
  'societe',
  'productions',
  'opinions',
  'chroniques',
  'reportages',
]);

const parseGallery = (gallery: unknown): unknown[] => {
  if (Array.isArray(gallery)) return gallery;
  if (typeof gallery !== 'string' || !gallery) return [];
  const parsed: unknown = JSON.parse(gallery);
  if (!Array.isArray(parsed)) throw new Error('Galerie d’article invalide dans D1.');
  return parsed;
};

const getId = (request: Request): string =>
  decodeURIComponent(new URL(request.url).pathname.split('/').pop() ?? '');

const getArticle = async (db: Env['DB'], id: string): Promise<D1Row | null> => {
  const { results = [] } = await db
    .prepare('SELECT * FROM articles WHERE id = ? AND is_deleted = 0 LIMIT 1')
    .bind(id)
    .all();
  return results[0] ?? null;
};

const canEdit = (
  row: D1Row,
  userId: string,
  role: 'redacteur' | 'chef',
): boolean => role === 'chef' || row.author_id === userId;

export const onRequestGet: PagesFunction<Env> = async (context) => {
  const authorization = await requireApprovedEditor(context);
  if (authorization instanceof Response) return authorization;

  try {
    const row = await getArticle(context.env.DB, getId(context.request));
    if (!row) return Response.json({ data: null });
    if (!canEdit(row, authorization.user.id, authorization.profile.role)) {
      return Response.json({ error: 'Accès à cet article interdit.' }, { status: 403 });
    }
    return Response.json({ data: { ...row, gallery: parseGallery(row.gallery) } });
  } catch (error) {
    console.error('Échec de lecture de l’article dans D1', error);
    return Response.json({ error: 'Impossible de charger l’article.' }, { status: 500 });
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
      return Response.json({ error: 'Données d’article invalides.' }, { status: 400 });
    }
    body = value as Record<string, unknown>;
  } catch {
    return Response.json({ error: 'Données JSON invalides.' }, { status: 400 });
  }

  let article: ArticleInput;
  try {
    const section = typeof body.section === 'string' ? body.section : '';
    const status = body.status;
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
    const gallery = body.gallery ?? [];
    if (
      !ARTICLE_SECTIONS.has(section) ||
      (status !== 'draft' && status !== 'published') ||
      !Array.isArray(gallery) ||
      gallery.length > 30 ||
      JSON.stringify(gallery).length > 100_000
    ) {
      throw new Error('Données d’article invalides.');
    }
    article = {
      slug: requiredText(body.slug, 'slug', 120),
      section,
      title_fr: requiredText(body.title_fr, 'title_fr', 240),
      title_en: optionalText(body.title_en, 'title_en', 240),
      excerpt_fr: requiredText(body.excerpt_fr, 'excerpt_fr', 2_000),
      excerpt_en: optionalText(body.excerpt_en, 'excerpt_en', 2_000),
      body_fr: requiredText(body.body_fr, 'body_fr', 250_000),
      body_en: optionalText(body.body_en, 'body_en', 250_000),
      author: requiredText(body.author, 'author', 160),
      image_path: optionalText(body.image_path, 'image_path', 1_000),
      image_url: optionalText(body.image_url, 'image_url', 2_000),
      read_time: requiredText(body.read_time, 'read_time', 40),
      status,
      gallery,
    };
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : 'Données d’article invalides.' },
      { status: 400 },
    );
  }

  const id = getId(context.request);
  const now = new Date().toISOString();
  try {
    const existing = await getArticle(context.env.DB, id);
    if (!existing) return Response.json({ error: 'Article introuvable.' }, { status: 404 });
    if (!canEdit(existing, authorization.user.id, authorization.profile.role)) {
      return Response.json({ error: 'Modification de cet article interdite.' }, { status: 403 });
    }

    await context.env.DB.prepare(
      `UPDATE articles SET
        slug = ?, section = ?, title_fr = ?, title_en = ?, excerpt_fr = ?, excerpt_en = ?,
        body_fr = ?, body_en = ?, author = ?, image_path = ?, image_url = ?, read_time = ?,
        status = ?, gallery = ?, updated_at = ?, published_at = ?
       WHERE id = ? AND is_deleted = 0`,
    )
      .bind(
        article.slug,
        article.section,
        article.title_fr,
        article.title_en,
        article.excerpt_fr,
        article.excerpt_en,
        article.body_fr,
        article.body_en,
        article.author,
        article.image_path,
        article.image_url,
        article.read_time,
        article.status,
        JSON.stringify(article.gallery),
        now,
        // The first publication date is permanent, even if the article returns to draft.
        typeof existing.published_at === 'string'
          ? existing.published_at
          : existing.status === 'published'
            ? existing.created_at
            : article.status === 'published' ? now : null,
        id,
      )
      .run();

    const row = await getArticle(context.env.DB, id);
    if (!row) return Response.json({ error: 'Article introuvable.' }, { status: 404 });
    return Response.json({ data: { ...row, gallery: parseGallery(row.gallery) } });
  } catch (error) {
    console.error('Échec de mise à jour de l’article dans D1', error);
    return Response.json({ error: 'Impossible de modifier l’article.' }, { status: 500 });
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
    const row = await getArticle(context.env.DB, id);
    if (!row) return Response.json({ error: 'Article introuvable.' }, { status: 404 });
    if (!canEdit(row, authorization.user.id, authorization.profile.role)) {
      return Response.json({ error: 'Suppression de cet article interdite.' }, { status: 403 });
    }
    const { results } = await context.env.DB.prepare(
      `DELETE FROM articles
       WHERE id = ? AND is_deleted = 0 AND (? = 'chef' OR author_id = ?)
       RETURNING id`,
    )
      .bind(id, authorization.profile.role, authorization.user.id)
      .all();
    if (results.length === 0) {
      return Response.json({ error: 'L’article a changé. Actualisez la liste et réessayez.' }, { status: 409 });
    }
    return Response.json({ success: true });
  } catch (error) {
    console.error('Échec de suppression de l’article dans D1', error);
    return Response.json({ error: 'Impossible de supprimer l’article.' }, { status: 500 });
  }
};
