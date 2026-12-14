import { aboutImageUrl } from '@/lib/about';
import { requestApi } from '@/lib/apiClient';

export const DONATE_BLOCK_KIND = 'donate';

export interface DonateSlideRow {
  id: string;
  sort_order: number;
  title_fr: string | null;
  title_en: string | null;
  image_path: string | null;
  image_url: string | null;
}

export interface DonateSlideDraft {
  id?: string;
  sort_order: number;
  caption_fr: string;
  caption_en: string;
  image_path: string | null;
  image_url: string;
}

export interface DonateSlideView {
  id: string;
  src: string;
  captionFr: string;
  captionEn: string;
}

export async function fetchDonateSlideRows(): Promise<DonateSlideRow[]> {
  const { blocks } = await requestApi<{
    blocks: Array<DonateSlideRow & { kind: string }>;
  }>('/api/about');
  return blocks
    .filter((block) => block.kind === DONATE_BLOCK_KIND)
    .map(({ id, sort_order, title_fr, title_en, image_path, image_url }) => ({
      id,
      sort_order,
      title_fr,
      title_en,
      image_path,
      image_url,
    }))
    .sort((left, right) => left.sort_order - right.sort_order);
}

export const toDonateDraft = (row: DonateSlideRow): DonateSlideDraft => ({
  id: row.id,
  sort_order: row.sort_order,
  caption_fr: row.title_fr ?? '',
  caption_en: row.title_en ?? '',
  image_path: row.image_path,
  image_url: row.image_url ?? '',
});

export async function fetchDonateSlides(): Promise<DonateSlideView[]> {
  const rows = await fetchDonateSlideRows();
  const views = await Promise.all(
    rows.map(async (row) => ({
      id: row.id,
      src: await aboutImageUrl({ image_path: row.image_path, image_url: row.image_url }),
      captionFr: row.title_fr ?? '',
      captionEn: row.title_en ?? '',
    })),
  );
  return views.filter((view) => Boolean(view.src));
}

export const emptyDonateSlide = (sortOrder: number): DonateSlideDraft => ({
  sort_order: sortOrder,
  caption_fr: '',
  caption_en: '',
  image_path: null,
  image_url: '',
});

const cleanSlide = (draft: DonateSlideDraft, index: number) => ({
  kind: DONATE_BLOCK_KIND,
  sort_order: index + 1,
  meta: '',
  title_fr: draft.caption_fr.trim(),
  title_en: draft.caption_en.trim() ? draft.caption_en.trim() : null,
  subtitle_fr: '',
  subtitle_en: null,
  text_fr: '',
  text_en: null,
  image_path: draft.image_path,
  image_url: draft.image_path
    ? null
    : draft.image_url.trim()
      ? draft.image_url.trim()
      : null,
  updated_at: new Date().toISOString(),
});

export async function saveDonateSlides(
  drafts: DonateSlideDraft[],
  removedIds: string[],
): Promise<void> {
  const usable = drafts.filter((draft) => Boolean(draft.image_path || draft.image_url.trim()));
  const blocks = usable.map((draft, index) => ({
    id: draft.id,
    ...cleanSlide(draft, index),
  }));
  if (blocks.length > 0) {
    await requestApi<{ success: boolean }>('/api/about/blocks', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ blocks }),
    });
  }

  if (removedIds.length > 0) {
    await requestApi<{ success: boolean }>('/api/about/blocks', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ids: removedIds }),
    });
  }
}