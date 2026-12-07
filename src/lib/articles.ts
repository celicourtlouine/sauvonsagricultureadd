import { supabase, ARTICLES_BUCKET } from '@/lib/supabaseClient';
import type { GalleryPhoto, SectionArticle } from '@/types/section';
import { platformImage } from '@/lib/platformServices';

export type ArticleSection =
  | 'economie'
  | 'environnement'
  | 'societe'
  | 'productions'
  | 'opinions'
  | 'chroniques'
  | 'reportages';

export type ArticleStatus = 'draft' | 'published';

export interface GalleryItem {
  path?: string | null;
  url?: string | null;
  caption_fr?: string | null;
  caption_en?: string | null;
  credit?: string | null;
}

export interface DbArticle {
  id: string;
  slug: string;
  section: ArticleSection;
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
  status: ArticleStatus;
  published_at: string | null;
  author_id: string | null;
  gallery: GalleryItem[] | null;
  created_at: string;
  updated_at: string;
}

export interface ArticleDraft {
  slug: string;
  section: ArticleSection;
  title_fr: string;
  title_en: string;
  excerpt_fr: string;
  excerpt_en: string;
  body_fr: string;
  body_en: string;
  author: string;
  image_path: string | null;
  image_url: string | null;
  read_time: string;
  status: ArticleStatus;
  gallery: GalleryItem[];
}

export interface ArticleSearchResult {
  slug: string;
  section: ArticleSection;
  sectionLabel: string;
  title: string;
  excerpt: string;
  date: string;
  readTime: string;
  author: string;
  image: string;
}

export const ARTICLE_SECTIONS: { key: ArticleSection; label: string }[] = [
  { key: 'economie', label: 'Économie' },
  { key: 'environnement', label: 'Environnement' },
  { key: 'societe', label: 'Société' },
  { key: 'productions', label: 'Productions' },
  { key: 'opinions', label: 'Opinions' },
  { key: 'chroniques', label: 'Chroniques' },
  { key: 'reportages', label: 'Reportages' },
];

const SECTION_LABEL: Record<string, { fr: string; en: string }> = {
  economie: { fr: 'Économie', en: 'Economy' },
  environnement: { fr: 'Environnement', en: 'Environment' },
  societe: { fr: 'Société', en: 'Society' },
  productions: { fr: 'Productions', en: 'Productions' },
  opinions: { fr: 'Opinions', en: 'Opinions' },
  chroniques: { fr: 'Chroniques', en: 'Columns' },
  reportages: { fr: 'Reportages', en: 'Photo essays' },
};

export const sectionLabelFr = (section: string): string =>
  ARTICLE_SECTIONS.find((item) => item.key === section)?.label ?? section;

export const slugify = (value: string): string =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 70) || 'article';

export const splitParagraphs = (body: string): string[] =>
  body
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

export const estimateReadTime = (body: string): string => {
  const words = body.trim().split(/\s+/).filter(Boolean).length;
  return `${Math.max(2, Math.round(words / 190))} min`;
};

const formatDate = (iso: string, lang: 'fr' | 'en'): string => {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat(lang === 'fr' ? 'fr-FR' : 'en-US', {
    day: 'numeric',
    month: lang === 'fr' ? 'long' : 'short',
    year: 'numeric',
  }).format(date);
};

const FALLBACK_IMAGE = platformImage(
  'query=Haitian%20agricultural%20landscape%20with%20terraced%20fields%20and%20farmers%20working%20at%20sunrise%2C%20documentary%20photojournalism%2C%20warm%20earthy%20tones%2C%20wide%20editorial%20composition&width=1600&height=1000&seq=article-fallback-2026&orientation=landscape',
);

export const articleImageUrl = async (article: {
  image_path?: string | null;
  image_url?: string | null;
}): Promise<string> => {
  if (article.image_path) {
    const { data } = await supabase.storage
      .from(ARTICLES_BUCKET)
      .createSignedUrl(article.image_path, 60 * 60 * 24 * 7);
    if (data?.signedUrl) return data.signedUrl;
  }
  if (article.image_url && article.image_url.trim()) return article.image_url.trim();
  return FALLBACK_IMAGE;
};

export const toSectionArticle = (
  row: DbArticle,
  image: string,
  gallery: GalleryPhoto[] = [],
): SectionArticle => {
  const publishedIso = row.published_at ?? row.created_at;
  const titleEn = row.title_en?.trim() ? row.title_en : row.title_fr;
  const excerptEn = row.excerpt_en?.trim() ? row.excerpt_en : row.excerpt_fr;
  const bodyEn = row.body_en?.trim() ? row.body_en : row.body_fr;

  return {
    slug: row.slug,
    filter: row.section,
    topic: SECTION_LABEL[row.section] ?? { fr: row.section, en: row.section },
    title: { fr: row.title_fr, en: titleEn },
    excerpt: { fr: row.excerpt_fr, en: excerptEn },
    author: row.author,
    date: { fr: formatDate(publishedIso, 'fr'), en: formatDate(publishedIso, 'en') },
    readTime: row.read_time,
    image,
    body: { fr: splitParagraphs(row.body_fr), en: splitParagraphs(bodyEn) },
    gallery,
  };
};

export const hydrateGallery = async (
  items: GalleryItem[] | null | undefined,
): Promise<GalleryPhoto[]> => {
  if (!Array.isArray(items) || items.length === 0) return [];
  const resolved = await Promise.all(
    items.map(async (item) => ({
      src: await articleImageUrl({ image_path: item.path ?? null, image_url: item.url ?? null }),
      caption: {
        fr: item.caption_fr?.trim() ?? '',
        en: item.caption_en?.trim() ? item.caption_en : item.caption_fr ?? '',
      },
      credit: item.credit?.trim() ?? '',
    })),
  );
  return resolved.filter((photo) => Boolean(photo.src));
};

const hydrate = async (rows: DbArticle[]): Promise<SectionArticle[]> =>
  Promise.all(
    rows.map(async (row) => {
      const [image, gallery] = await Promise.all([articleImageUrl(row), hydrateGallery(row.gallery)]);
      return toSectionArticle(row, image, gallery);
    }),
  );

export async function searchPublishedArticles(
  term: string,
  lang: 'fr' | 'en',
  limit = 6,
): Promise<ArticleSearchResult[]> {
  const safe = term.replace(/[%,()*\\]/g, ' ').replace(/\s+/g, ' ').trim();
  if (safe.length < 2) return [];

  try {
    const pattern = `%${safe}%`;
    const { data, error } = await supabase
      .from('articles')
      .select('*')
      .eq('status', 'published')
      .or(
        `title_fr.ilike.${pattern},title_en.ilike.${pattern},excerpt_fr.ilike.${pattern},excerpt_en.ilike.${pattern},author.ilike.${pattern}`,
      )
      .order('published_at', { ascending: false })
      .limit(limit);

    if (error || !data) return [];

    return await Promise.all(
      (data as DbArticle[]).map(async (row) => ({
        slug: row.slug,
        section: row.section,
        sectionLabel: SECTION_LABEL[row.section]?.[lang] ?? row.section,
        title: (lang === 'fr' ? row.title_fr : row.title_en?.trim() || row.title_fr) ?? row.title_fr,
        excerpt: (lang === 'fr' ? row.excerpt_fr : row.excerpt_en?.trim() || row.excerpt_fr) ?? '',
        date: formatDate(row.published_at ?? row.created_at, lang),
        readTime: row.read_time,
        author: row.author,
        image: await articleImageUrl(row),
      })),
    );
  } catch {
    return [];
  }
}

export async function fetchPublishedArticles(section?: ArticleSection): Promise<SectionArticle[]> {
  try {
    let query = supabase
      .from('articles')
      .select('*')
      .eq('status', 'published')
      .order('published_at', { ascending: false })
      .limit(80);

    if (section) query = query.eq('section', section);

    const { data, error } = await query;
    if (error || !data) return [];
    return await hydrate(data as DbArticle[]);
  } catch {
    return [];
  }
}

export async function fetchPublishedArticleBySlug(slug: string): Promise<SectionArticle | null> {
  try {
    const { data, error } = await supabase
      .from('articles')
      .select('*')
      .eq('slug', slug)
      .eq('status', 'published')
      .maybeSingle();

    if (error || !data) return null;
    const row = data as DbArticle;
    const [image, gallery] = await Promise.all([articleImageUrl(row), hydrateGallery(row.gallery)]);
    return toSectionArticle(row, image, gallery);
  } catch {
    return null;
  }
}

export async function fetchEditorArticles(userId: string, isChief: boolean): Promise<DbArticle[]> {
  let query = supabase.from('articles').select('*').order('updated_at', { ascending: false });
  if (!isChief) query = query.eq('author_id', userId);
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data ?? []) as DbArticle[];
}

export async function fetchArticleById(id: string): Promise<DbArticle | null> {
  const { data, error } = await supabase.from('articles').select('*').eq('id', id).maybeSingle();
  if (error) throw new Error(error.message);
  return (data as DbArticle) ?? null;
}

export const uploadArticleImage = async (file: File, folder: 'covers' | 'gallery'): Promise<string> => {
  const rawName = file.name.toLowerCase();
  const extension = rawName.includes('.') ? rawName.split('.').pop() ?? 'jpg' : 'jpg';
  const base = rawName
    .replace(/\.[^.]+$/, '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40) || 'photo';
  const safeExtension = extension.replace(/[^a-z0-9]/g, '') || 'jpg';
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}-${base}.${safeExtension}`;

  const { error } = await supabase.storage
    .from(ARTICLES_BUCKET)
    .upload(path, file, { upsert: false, contentType: file.type || 'image/jpeg' });

  if (error) throw new Error(error.message);
  return path;
};

export const uploadArticleCover = (file: File): Promise<string> =>
  uploadArticleImage(file, 'covers');

export const uploadGalleryImage = (file: File): Promise<string> =>
  uploadArticleImage(file, 'gallery');

export async function saveArticle(
  draft: ArticleDraft,
  articleId?: string,
  authorId?: string,
): Promise<DbArticle> {
  const payload = {
    ...draft,
    title_en: draft.title_en.trim() ? draft.title_en : null,
    excerpt_en: draft.excerpt_en.trim() ? draft.excerpt_en : null,
    body_en: draft.body_en.trim() ? draft.body_en : null,
    published_at:
      draft.status === 'published' ? new Date().toISOString() : null,
    updated_at: new Date().toISOString(),
  };

  if (articleId) {
    const { data, error } = await supabase
      .from('articles')
      .update(payload)
      .eq('id', articleId)
      .select('*')
      .single();
    if (error) throw new Error(error.message);
    return data as DbArticle;
  }

  const { data, error } = await supabase
    .from('articles')
    .insert({ ...payload, author_id: authorId ?? null })
    .select('*')
    .single();
  if (error) throw new Error(error.message);
  return data as DbArticle;
}

export async function deleteArticle(id: string): Promise<void> {
  const { error } = await supabase.from('articles').delete().eq('id', id);
  if (error) throw new Error(error.message);
}