import type { GalleryPhoto, SectionArticle } from '@/types/section';
import { platformImage } from '@/lib/platformServices';
import { requestApi } from '@/lib/apiClient';
import { resolveR2ImageUrl, uploadImageToR2 } from '@/lib/r2Storage';

export type ArticleSection =
  | 'actualites'
  | 'entretiens'
  | 'explicatifs'
  | 'portraits'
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
  { key: 'actualites', label: 'Actualités' },
  { key: 'entretiens', label: 'Entretiens' },
  { key: 'explicatifs', label: 'Explicatifs' },
  { key: 'opinions', label: 'Opinions' },
  { key: 'portraits', label: 'Portraits' },
  { key: 'chroniques', label: 'Chroniques' },
  { key: 'reportages', label: 'Reportages' },
];

const SECTION_LABEL: Record<string, { fr: string; en: string }> = {
  actualites: { fr: 'Actualités', en: 'News' },
  entretiens: { fr: 'Entretiens', en: 'Interviews' },
  explicatifs: { fr: 'Explicatifs', en: 'Explainers' },
  portraits: { fr: 'Portraits', en: 'Profiles' },
  economie: { fr: 'Économie', en: 'Economy' },
  environnement: { fr: 'Environnement', en: 'Environment' },
  societe: { fr: 'Société', en: 'Society' },
  productions: { fr: 'Productions', en: 'Productions' },
  opinions: { fr: 'Opinions', en: 'Opinions' },
  chroniques: { fr: 'Chroniques', en: 'Columns' },
  reportages: { fr: 'Reportages', en: 'Photo essays' },
};

export const sectionLabelFr = (section: string): string =>
  SECTION_LABEL[section]?.fr ?? section;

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

// D1's datetime('now') values are UTC but carry no time zone marker.
const parseTimestamp = (value: string): Date =>
  new Date(/^\d{4}-\d{2}-\d{2} [\d:.]+$/.test(value) ? `${value.replace(' ', 'T')}Z` : value);

/** Date and time in Haiti, e.g. "27 décembre à 15 h 28"; the year is shown only for past years. */
const formatTimestamp = (date: Date, lang: 'fr' | 'en'): string => {
  const timeZone = 'America/Port-au-Prince';
  const year = new Intl.DateTimeFormat('en-US', { year: 'numeric', timeZone });
  return new Intl.DateTimeFormat(lang === 'fr' ? 'fr-CA' : 'en-US', {
    day: 'numeric',
    month: 'long',
    year: year.format(date) === year.format(new Date()) ? undefined : 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZone,
  }).format(date);
};

export const articleTimestamps = (
  publishedAt: string,
  updatedAt: string | null | undefined,
  lang: 'fr' | 'en',
): { published: string; updated: string } => {
  const published = parseTimestamp(publishedAt);
  if (Number.isNaN(published.getTime())) return { published: '', updated: '' };
  const updated = updatedAt ? parseTimestamp(updatedAt) : null;
  // Saving within a minute of publication is not reported as an update.
  const wasUpdated = updated !== null && updated.getTime() - published.getTime() >= 60_000;
  return {
    published: formatTimestamp(published, lang),
    updated: wasUpdated ? formatTimestamp(updated, lang) : '',
  };
};

const FALLBACK_IMAGE = platformImage(
  'query=Haitian%20agricultural%20landscape%20with%20terraced%20fields%20and%20farmers%20working%20at%20sunrise%2C%20documentary%20photojournalism%2C%20warm%20earthy%20tones%2C%20wide%20editorial%20composition&width=1600&height=1000&seq=article-fallback-2026&orientation=landscape',
);

export const articleImageUrl = async (article: {
  image_path?: string | null;
  image_url?: string | null;
}): Promise<string> => {
  if (article.image_path) {
    const r2Url = resolveR2ImageUrl(article.image_path);
    if (r2Url) return r2Url;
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
    publishedAt: publishedIso,
    updatedAt: row.updated_at,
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
    const params = new URLSearchParams({ search: safe, limit: String(limit) });
    const { data } = await requestApi<{ data: DbArticle[] }>(`/api/articles?${params}`);

    return await Promise.all(
      data.map(async (row) => ({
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

export async function fetchPublishedArticles(
  section?: ArticleSection,
  options?: { sort?: 'views'; limit?: number },
): Promise<SectionArticle[]> {
  const params = new URLSearchParams({ limit: String(options?.limit ?? 80) });
  if (section) params.set('section', section);
  if (options?.sort) params.set('sort', options.sort);
  const { data } = await requestApi<{ data: DbArticle[] }>(`/api/articles?${params}`);
  return hydrate(data);
}

export async function recordArticleView(slug: string): Promise<void> {
  await requestApi<{ success: boolean }>(`/api/articles/${encodeURIComponent(slug)}/view`, {
    method: 'POST',
  });
}

export async function fetchPublishedArticleBySlug(slug: string): Promise<SectionArticle | null> {
  try {
    const params = new URLSearchParams({ slug, limit: '1' });
    const { data } = await requestApi<{ data: DbArticle[] }>(`/api/articles?${params}`);
    const row = data[0];
    if (!row) return null;
    const [image, gallery] = await Promise.all([articleImageUrl(row), hydrateGallery(row.gallery)]);
    return toSectionArticle(row, image, gallery);
  } catch {
    return null;
  }
}

export async function fetchEditorArticles(_userId: string, _isChief: boolean): Promise<DbArticle[]> {
  const { data } = await requestApi<{ data: DbArticle[] }>('/api/articles?editor=true');
  return data;
}

export async function fetchArticleById(id: string): Promise<DbArticle | null> {
  const { data } = await requestApi<{ data: DbArticle | null }>(
    `/api/articles/${encodeURIComponent(id)}`,
  );
  return data;
}

export const uploadArticleImage = async (file: File, folder: 'covers' | 'gallery'): Promise<string> => {
  return uploadImageToR2(file, `articles/${folder}`);
};

export const uploadArticleCover = (file: File): Promise<string> =>
  uploadArticleImage(file, 'covers');

export const uploadGalleryImage = (file: File): Promise<string> =>
  uploadArticleImage(file, 'gallery');

export async function saveArticle(
  draft: ArticleDraft,
  articleId?: string,
  _authorId?: string,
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

  const result = await requestApi<{ data: DbArticle }>(
    articleId ? `/api/articles/${encodeURIComponent(articleId)}` : '/api/articles',
    {
      method: articleId ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    },
  );
  return result.data;
}

export async function deleteArticle(id: string): Promise<void> {
  await requestApi<{ success: boolean }>(`/api/articles/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}