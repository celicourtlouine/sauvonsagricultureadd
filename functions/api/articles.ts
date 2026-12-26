import { isSameOriginRequest, requireApprovedEditor } from '../_auth';
import type { D1Database, D1Row, PagesFunction } from '../_types';

interface Env {
  DB: D1Database;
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

export const onRequestGet: PagesFunction<Env> = async (context) => {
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

  const section = url.searchParams.get('section');
  const slug = url.searchParams.get('slug')?.trim();
  const search = url.searchParams.get('search')?.trim().slice(0, 100);
  const sortByViews = !editorMode && url.searchParams.get('sort') === 'views';
  const requestedLimit = Number.parseInt(url.searchParams.get('limit') ?? '80', 10);
  const limit = Number.isFinite(requestedLimit)
    ? Math.max(1, Math.min(requestedLimit, editorMode ? 200 : 80))
    : editorMode
      ? 200
      : 80;

  if (!editorMode && section && !ARTICLE_SECTIONS.has(section)) {
    return Response.json({ error: 'Section d’article invalide.' }, { status: 400 });
  }

  const conditions = editorMode ? ['is_deleted = 0'] : ["status = 'published'", 'is_deleted = 0'];
  const values: (string | number)[] = [];

  if (!editorMode) {
    conditions.push("section != 'chroniques'");
  }
  if (sortByViews) {
    conditions.push('COALESCE(view_count, 0) > 0');
  }
  if (editorMode && !isChief) {
    conditions.push('author_id = ?');
    values.push(editorId ?? '');
  }
  if (section) {
    conditions.push('section = ?');
    values.push(section);
  }
  if (slug) {
    conditions.push('slug = ?');
    values.push(slug);
  }
  if (search) {
    const pattern = `%${search.replace(/[%_]/g, '\\$&')}%`;
    conditions.push(
      "(title_fr LIKE ? ESCAPE '\\' COLLATE NOCASE OR title_en LIKE ? ESCAPE '\\' COLLATE NOCASE OR excerpt_fr LIKE ? ESCAPE '\\' COLLATE NOCASE OR excerpt_en LIKE ? ESCAPE '\\' COLLATE NOCASE OR author LIKE ? ESCAPE '\\' COLLATE NOCASE)",
    );
    values.push(pattern, pattern, pattern, pattern, pattern);
  }

  try {
    const orderBy = editorMode
      ? 'updated_at DESC, created_at DESC'
      : sortByViews
        ? 'view_count DESC, published_at DESC, created_at DESC, id DESC'
        : 'published_at DESC, created_at DESC, id DESC';
    const { results = [] } = await context.env.DB.prepare(
      `SELECT * FROM articles
       WHERE ${conditions.join(' AND ')}
       ORDER BY ${orderBy}
       LIMIT ?`,
    )
      .bind(...values, limit)
      .all();

    return Response.json({
      data: results.map((row: D1Row) => ({
        ...row,
        gallery: parseGallery(row.gallery),
      })),
    });
  } catch (error) {
    console.error('Échec de lecture des articles dans D1', error);
    return Response.json({ error: 'Impossible de charger les articles.' }, { status: 500 });
  }
};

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

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const optionalText = (value: unknown, field: string, maxLength: number): string | null => {
  if (value === null || value === undefined || value === '') return null;
  if (typeof value !== 'string' || value.length > maxLength) {
    throw new Error(`Champ ${field} invalide.`);
  }
  return value;
};

const requiredText = (value: unknown, field: string, maxLength: number): string => {
  if (typeof value !== 'string' || !value.trim() || value.length > maxLength) {
    throw new Error(`Champ ${field} invalide.`);
  }
  return value.trim();
};

const parseArticleInput = (body: unknown): ArticleInput => {
  if (!isRecord(body)) throw new Error('Données d’article invalides.');
  const section = requiredText(body.section, 'section', 32);
  const status = body.status;
  if (!ARTICLE_SECTIONS.has(section)) throw new Error('Section d’article invalide.');
  if (status !== 'draft' && status !== 'published') {
    throw new Error('Statut d’article invalide.');
  }
  const gallery = body.gallery ?? [];
  if (!Array.isArray(gallery) || gallery.length > 30 || JSON.stringify(gallery).length > 100_000) {
    throw new Error('Galerie d’article invalide.');
  }

  return {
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
};

const getArticleRow = async (db: D1Database, id: string): Promise<D1Row | null> => {
  const { results = [] } = await db
    .prepare('SELECT * FROM articles WHERE id = ? AND is_deleted = 0 LIMIT 1')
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

  let article: ArticleInput;
  try {
    article = parseArticleInput(await context.request.json());
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : 'Données d’article invalides.' },
      { status: 400 },
    );
  }

  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  const publishedAt = article.status === 'published' ? now : null;

  try {
    await context.env.DB.prepare(
      `INSERT INTO articles (
        id, slug, section, title_fr, title_en, excerpt_fr, excerpt_en,
        body_fr, body_en, author, image_path, image_url, read_time, status,
        gallery, author_id, created_at, updated_at, published_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
      .bind(
        id,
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
        authorization.user.id,
        now,
        now,
        publishedAt,
      )
      .run();

    const row = await getArticleRow(context.env.DB, id);
    if (!row) throw new Error('Article créé mais impossible à relire.');
    return Response.json(
      { data: { ...row, gallery: parseGallery(row.gallery) } },
      { status: 201 },
    );
  } catch (error) {
    console.error('Échec de création de l’article dans D1', error);
    if (error instanceof Error && /UNIQUE constraint failed:\s*articles\.slug\b/i.test(error.message)) {
      return Response.json({ error: 'ARTICLE_SLUG_EXISTS' }, { status: 409 });
    }
    return Response.json({ error: 'Impossible de créer l’article.' }, { status: 500 });
  }
};
