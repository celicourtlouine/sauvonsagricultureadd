import type { SyntheticEvent } from 'react';
import { supabase } from '@/lib/supabaseClient';
import type { LocalizedText } from '@/hooks/useLocale';

export type VideoStatus = 'draft' | 'published';

export interface DbVideo {
  id: string;
  youtube_id: string;
  youtube_url: string;
  title_fr: string;
  title_en: string | null;
  description_fr: string;
  description_en: string | null;
  author: string;
  status: VideoStatus;
  published_at: string;
  author_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface VideoDraft {
  youtube_id: string;
  youtube_url: string;
  title_fr: string;
  title_en: string;
  description_fr: string;
  description_en: string;
  author?: string;
  status: VideoStatus;
  published_at: string;
}

export const youtubeThumbnail = (youtubeId: string): string =>
  `https://i.ytimg.com/vi/${youtubeId}/maxresdefault.jpg`;

export const youtubeThumbnailFallback = (youtubeId: string): string =>
  `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`;

/**
 * Quand la miniature HD n'existe pas (vidéos anciennes), on retombe sur la
 * miniature standard plutôt que d'afficher une image cassée.
 */
export const handleThumbnailError = (
  event: SyntheticEvent<HTMLImageElement>,
): void => {
  const img = event.currentTarget;
  if (img.dataset.fallbackApplied === 'true') return;
  if (!img.src.includes('maxresdefault')) return;
  img.dataset.fallbackApplied = 'true';
  img.src = img.src.replace('maxresdefault', 'hqdefault');
};

export const extractYoutubeId = (input: string): string => {
  const value = (input || '').trim();
  if (!value) return '';

  const patterns = [
    /(?:youtube\.com\/watch\?(?:.*&)?v=)([A-Za-z0-9_-]{11})/,
    /(?:youtu\.be\/)([A-Za-z0-9_-]{11})/,
    /(?:youtube\.com\/shorts\/)([A-Za-z0-9_-]{11})/,
    /(?:youtube\.com\/embed\/)([A-Za-z0-9_-]{11})/,
    /(?:youtube\.com\/live\/)([A-Za-z0-9_-]{11})/,
  ];

  for (const pattern of patterns) {
    const match = value.match(pattern);
    if (match) return match[1];
  }

  if (/^[A-Za-z0-9_-]{11}$/.test(value)) return value;
  return '';
};

export const formatVideoDate = (iso: string, lang: 'fr' | 'en'): string => {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat(lang === 'fr' ? 'fr-FR' : 'en-US', {
    day: 'numeric',
    month: lang === 'fr' ? 'long' : 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
};

export const toDateInputValue = (iso: string): string => {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().slice(0, 10);
};

export interface YoutubeVideoInfo {
  youtubeId: string;
  title: string;
  description: string;
  publishedAt: string;
  thumbnail: string;
}

const readFunctionError = async (error: unknown): Promise<string> => {
  try {
    const context = (error as { context?: Response }).context;
    if (context && typeof context.clone === 'function') {
      const payload = (await context.clone().json()) as { error?: string };
      if (payload?.error) return payload.error;
    }
  } catch {
    return '';
  }
  return '';
};

export async function fetchYoutubeVideoInfo(input: string): Promise<YoutubeVideoInfo> {
  const youtubeId = extractYoutubeId(input);
  if (!youtubeId) throw new Error('Lien YouTube invalide.');

  const { data, error } = await supabase.functions.invoke('youtube-video-info', {
    body: { url: `https://www.youtube.com/watch?v=${youtubeId}` },
  });

  if (error) {
    const message = await readFunctionError(error);
    throw new Error(
      message || 'Impossible de récupérer les informations de cette vidéo sur YouTube.',
    );
  }

  const payload = (data ?? null) as Partial<YoutubeVideoInfo> | null;
  const title = (payload?.title ?? '').trim();
  if (!title) {
    throw new Error(
      'Impossible de récupérer le titre de cette vidéo. Vérifiez que le lien est public.',
    );
  }

  return {
    youtubeId: payload?.youtubeId ?? youtubeId,
    title,
    description: payload?.description ?? '',
    publishedAt: payload?.publishedAt ?? '',
    thumbnail: payload?.thumbnail ?? youtubeThumbnail(youtubeId),
  };
}

export async function fetchPublishedVideos(): Promise<DbVideo[]> {
  try {
    const { data, error } = await supabase
      .from('videos')
      .select('*')
      .eq('status', 'published')
      .order('published_at', { ascending: false })
      .limit(120);

    if (error || !data) return [];
    return data as DbVideo[];
  } catch {
    return [];
  }
}

export async function fetchEditorVideos(userId: string, isChief: boolean): Promise<DbVideo[]> {
  let query = supabase.from('videos').select('*').order('updated_at', { ascending: false });
  if (!isChief) query = query.eq('author_id', userId);
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data ?? []) as DbVideo[];
}

export async function fetchVideoById(id: string): Promise<DbVideo | null> {
  const { data, error } = await supabase.from('videos').select('*').eq('id', id).maybeSingle();
  if (error) throw new Error(error.message);
  return (data as DbVideo) ?? null;
}

export async function saveVideo(
  draft: VideoDraft,
  videoId?: string,
  authorId?: string,
): Promise<DbVideo> {
  const day = toDateInputValue(draft.published_at) || toDateInputValue(new Date().toISOString());
  const publishedAt = new Date(`${day}T12:00:00.000Z`);

  const payload = {
    youtube_id: draft.youtube_id,
    youtube_url: draft.youtube_url || `https://www.youtube.com/watch?v=${draft.youtube_id}`,
    title_fr: draft.title_fr.trim(),
    title_en: draft.title_en.trim() ? draft.title_en.trim() : null,
    description_fr: draft.description_fr.trim(),
    description_en: draft.description_en.trim() ? draft.description_en.trim() : null,
    author: (draft.author ?? '').trim(),
    status: draft.status,
    published_at: (Number.isNaN(publishedAt.getTime()) ? new Date() : publishedAt).toISOString(),
    updated_at: new Date().toISOString(),
  };

  if (videoId) {
    const { data, error } = await supabase
      .from('videos')
      .update(payload)
      .eq('id', videoId)
      .select('*')
      .single();
    if (error) throw new Error(error.message);
    return data as DbVideo;
  }

  const { data, error } = await supabase
    .from('videos')
    .insert({ ...payload, author_id: authorId ?? null })
    .select('*')
    .single();
  if (error) throw new Error(error.message);
  return data as DbVideo;
}

export async function deleteVideo(id: string): Promise<void> {
  const { error } = await supabase.from('videos').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export interface VideoViewItem {
  key: string;
  youtubeId: string;
  title: LocalizedText;
  date: LocalizedText;
  description: LocalizedText;
  image: string;
  publishedAt: string;
}

export const toVideoViewItem = (video: DbVideo): VideoViewItem => {
  const titleEn = video.title_en?.trim() ? video.title_en : video.title_fr;
  const descriptionEn = video.description_en?.trim()
    ? video.description_en
    : video.description_fr;

  return {
    key: `db-${video.id}`,
    youtubeId: video.youtube_id,
    title: { fr: video.title_fr, en: titleEn },
    date: {
      fr: formatVideoDate(video.published_at, 'fr'),
      en: formatVideoDate(video.published_at, 'en'),
    },
    description: { fr: video.description_fr, en: descriptionEn },
    image: youtubeThumbnail(video.youtube_id),
    publishedAt: (video.published_at || '').slice(0, 10),
  };
};