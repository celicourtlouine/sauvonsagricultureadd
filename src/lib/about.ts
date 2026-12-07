import { supabase, ARTICLES_BUCKET } from '@/lib/supabaseClient';

export type AboutBlockKind = 'stat' | 'timeline' | 'value' | 'team' | 'mission' | 'funding';

export interface AboutPageRow {
  id: number;
  kicker_fr: string;
  kicker_en: string | null;
  title_fr: string;
  title_en: string | null;
  lead_fr: string;
  lead_en: string | null;
  hero_path: string | null;
  hero_url: string | null;
  story_image_path: string | null;
  story_image_url: string | null;
  story_kicker_fr: string;
  story_kicker_en: string | null;
  story_title_fr: string;
  story_title_en: string | null;
  story1_fr: string;
  story1_en: string | null;
  story2_fr: string;
  story2_en: string | null;
  story3_fr: string;
  story3_en: string | null;
  quote_fr: string;
  quote_en: string | null;
  quote_author_fr: string;
  quote_author_en: string | null;
  stats_kicker_fr: string;
  stats_kicker_en: string | null;
  values_kicker_fr: string;
  values_kicker_en: string | null;
  values_intro_fr: string | null;
  values_intro_en: string | null;
  mission_title_fr: string | null;
  mission_title_en: string | null;
  mission_intro_fr: string | null;
  mission_intro_en: string | null;
  funding_title_fr: string | null;
  funding_title_en: string | null;
  funding_intro_fr: string | null;
  funding_intro_en: string | null;
  funding_note_fr: string | null;
  funding_note_en: string | null;
  team_title_fr: string;
  team_title_en: string | null;
  team_text_fr: string;
  team_text_en: string | null;
  cta_title_fr: string;
  cta_title_en: string | null;
  cta_text_fr: string;
  cta_text_en: string | null;
  contact_title_fr: string;
  contact_title_en: string | null;
  contact_address_fr: string;
  contact_address_en: string | null;
  contact_phone_fr: string;
  contact_phone_en: string | null;
  contact_email_fr: string;
  contact_email_en: string | null;
  contact_hours_fr: string;
  contact_hours_en: string | null;
  updated_at: string;
}

export type AboutPageDraft = Omit<AboutPageRow, 'id' | 'updated_at'>;

export const aboutContactFallback = {
  title: 'Nous contacter',
  address: '4, Rue Souvenir, Delmas 75, Haïti',
  phone: '+509 39 16 4452',
  email: 'redaction@sa509.com',
  hours: '',
  titleEn: 'Contact us',
};

export interface AboutBlock {
  id: string;
  kind: AboutBlockKind;
  sort_order: number;
  meta: string;
  title_fr: string;
  title_en: string | null;
  subtitle_fr: string;
  subtitle_en: string | null;
  text_fr: string;
  text_en: string | null;
  image_path: string | null;
  image_url: string | null;
}

export interface AboutBlockDraft {
  id?: string;
  kind: AboutBlockKind;
  sort_order: number;
  meta: string;
  title_fr: string;
  title_en: string;
  subtitle_fr: string;
  subtitle_en: string;
  text_fr: string;
  text_en: string;
  image_path: string | null;
  image_url: string | null;
}

export const emptyAboutPage = (): AboutPageDraft => ({
  kicker_fr: '',
  kicker_en: '',
  title_fr: '',
  title_en: '',
  lead_fr: '',
  lead_en: '',
  hero_path: null,
  hero_url: '',
  story_image_path: null,
  story_image_url: '',
  story_kicker_fr: '',
  story_kicker_en: '',
  story_title_fr: '',
  story_title_en: '',
  story1_fr: '',
  story1_en: '',
  story2_fr: '',
  story2_en: '',
  story3_fr: '',
  story3_en: '',
  quote_fr: '',
  quote_en: '',
  quote_author_fr: '',
  quote_author_en: '',
  stats_kicker_fr: '',
  stats_kicker_en: '',
  values_kicker_fr: '',
  values_kicker_en: '',
  values_intro_fr: '',
  values_intro_en: '',
  mission_title_fr: '',
  mission_title_en: '',
  mission_intro_fr: '',
  mission_intro_en: '',
  funding_title_fr: '',
  funding_title_en: '',
  funding_intro_fr: '',
  funding_intro_en: '',
  funding_note_fr: '',
  funding_note_en: '',
  team_title_fr: '',
  team_title_en: '',
  team_text_fr: '',
  team_text_en: '',
  cta_title_fr: '',
  cta_title_en: '',
  cta_text_fr: '',
  cta_text_en: '',
  contact_title_fr: aboutContactFallback.title,
  contact_title_en: '',
  contact_address_fr: aboutContactFallback.address,
  contact_address_en: '',
  contact_phone_fr: aboutContactFallback.phone,
  contact_phone_en: '',
  contact_email_fr: aboutContactFallback.email,
  contact_email_en: '',
  contact_hours_fr: aboutContactFallback.hours,
  contact_hours_en: '',
});

export const toAboutPageDraft = (row: AboutPageRow): AboutPageDraft => ({
  kicker_fr: row.kicker_fr ?? '',
  kicker_en: row.kicker_en ?? '',
  title_fr: row.title_fr ?? '',
  title_en: row.title_en ?? '',
  lead_fr: row.lead_fr ?? '',
  lead_en: row.lead_en ?? '',
  hero_path: row.hero_path,
  hero_url: row.hero_url ?? '',
  story_image_path: row.story_image_path ?? null,
  story_image_url: row.story_image_url ?? '',
  story_kicker_fr: row.story_kicker_fr ?? '',
  story_kicker_en: row.story_kicker_en ?? '',
  story_title_fr: row.story_title_fr ?? '',
  story_title_en: row.story_title_en ?? '',
  story1_fr: row.story1_fr ?? '',
  story1_en: row.story1_en ?? '',
  story2_fr: row.story2_fr ?? '',
  story2_en: row.story2_en ?? '',
  story3_fr: row.story3_fr ?? '',
  story3_en: row.story3_en ?? '',
  quote_fr: row.quote_fr ?? '',
  quote_en: row.quote_en ?? '',
  quote_author_fr: row.quote_author_fr ?? '',
  quote_author_en: row.quote_author_en ?? '',
  stats_kicker_fr: row.stats_kicker_fr ?? '',
  stats_kicker_en: row.stats_kicker_en ?? '',
  values_kicker_fr: row.values_kicker_fr ?? '',
  values_kicker_en: row.values_kicker_en ?? '',
  values_intro_fr: row.values_intro_fr ?? '',
  values_intro_en: row.values_intro_en ?? '',
  mission_title_fr: row.mission_title_fr ?? '',
  mission_title_en: row.mission_title_en ?? '',
  mission_intro_fr: row.mission_intro_fr ?? '',
  mission_intro_en: row.mission_intro_en ?? '',
  funding_title_fr: row.funding_title_fr ?? '',
  funding_title_en: row.funding_title_en ?? '',
  funding_intro_fr: row.funding_intro_fr ?? '',
  funding_intro_en: row.funding_intro_en ?? '',
  funding_note_fr: row.funding_note_fr ?? '',
  funding_note_en: row.funding_note_en ?? '',
  team_title_fr: row.team_title_fr ?? '',
  team_title_en: row.team_title_en ?? '',
  team_text_fr: row.team_text_fr ?? '',
  team_text_en: row.team_text_en ?? '',
  cta_title_fr: row.cta_title_fr ?? '',
  cta_title_en: row.cta_title_en ?? '',
  cta_text_fr: row.cta_text_fr ?? '',
  cta_text_en: row.cta_text_en ?? '',
  contact_title_fr: row.contact_title_fr || aboutContactFallback.title,
  contact_title_en: row.contact_title_en ?? '',
  contact_address_fr: row.contact_address_fr || aboutContactFallback.address,
  contact_address_en: row.contact_address_en ?? '',
  contact_phone_fr: row.contact_phone_fr || aboutContactFallback.phone,
  contact_phone_en: row.contact_phone_en ?? '',
  contact_email_fr: row.contact_email_fr || aboutContactFallback.email,
  contact_email_en: row.contact_email_en ?? '',
  contact_hours_fr: row.contact_hours_fr || aboutContactFallback.hours,
  contact_hours_en: row.contact_hours_en ?? '',
});

export const toBlockDraft = (block: AboutBlock): AboutBlockDraft => ({
  id: block.id,
  kind: block.kind,
  sort_order: block.sort_order,
  meta: block.meta ?? '',
  title_fr: block.title_fr ?? '',
  title_en: block.title_en ?? '',
  subtitle_fr: block.subtitle_fr ?? '',
  subtitle_en: block.subtitle_en ?? '',
  text_fr: block.text_fr ?? '',
  text_en: block.text_en ?? '',
  image_path: block.image_path,
  image_url: block.image_url ?? '',
});

export const newBlock = (kind: AboutBlockKind, sortOrder: number): AboutBlockDraft => ({
  kind,
  sort_order: sortOrder,
  meta: '',
  title_fr: '',
  title_en: '',
  subtitle_fr: '',
  subtitle_en: '',
  text_fr: '',
  text_en: '',
  image_path: null,
  image_url: '',
});

export const aboutImageUrl = async (image: {
  image_path?: string | null;
  image_url?: string | null;
}): Promise<string> => {
  if (image.image_path) {
    const { data } = await supabase.storage
      .from(ARTICLES_BUCKET)
      .createSignedUrl(image.image_path, 60 * 60 * 24 * 7);
    if (data?.signedUrl) return data.signedUrl;
  }
  return image.image_url?.trim() ? image.image_url.trim() : '';
};

export async function fetchAboutPage(): Promise<AboutPageRow | null> {
  const { data, error } = await supabase.from('about_page').select('*').eq('id', 1).maybeSingle();
  if (error) throw new Error(error.message);
  return (data as AboutPageRow) ?? null;
}

export async function fetchAboutBlocks(): Promise<AboutBlock[]> {
  const { data, error } = await supabase
    .from('about_blocks')
    .select('*')
    .order('kind', { ascending: true })
    .order('sort_order', { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []) as AboutBlock[];
}

export async function fetchAboutContent(): Promise<{
  page: AboutPageRow | null;
  blocks: AboutBlock[];
}> {
  try {
    const [page, blocks] = await Promise.all([fetchAboutPage(), fetchAboutBlocks()]);
    return { page, blocks };
  } catch {
    return { page: null, blocks: [] };
  }
}

const cleanBlock = (draft: AboutBlockDraft) => ({
  kind: draft.kind,
  sort_order: draft.sort_order,
  meta: draft.meta.trim(),
  title_fr: draft.title_fr.trim(),
  title_en: draft.title_en.trim() ? draft.title_en.trim() : null,
  subtitle_fr: draft.subtitle_fr.trim(),
  subtitle_en: draft.subtitle_en.trim() ? draft.subtitle_en.trim() : null,
  text_fr: draft.text_fr.trim(),
  text_en: draft.text_en.trim() ? draft.text_en.trim() : null,
  image_path: draft.image_path,
  image_url: draft.image_path ? null : draft.image_url.trim() ? draft.image_url.trim() : null,
  updated_at: new Date().toISOString(),
});

export async function saveAboutBlocks(blocks: AboutBlockDraft[]): Promise<void> {
  if (blocks.length === 0) return;

  const updates = blocks.filter((block) => Boolean(block.id));
  const inserts = blocks.filter((block) => !block.id);

  for (const block of updates) {
    const { error } = await supabase
      .from('about_blocks')
      .update(cleanBlock(block))
      .eq('id', block.id as string);
    if (error) throw new Error(error.message);
  }

  if (inserts.length > 0) {
    const { error } = await supabase.from('about_blocks').insert(inserts.map(cleanBlock));
    if (error) throw new Error(error.message);
  }
}

export const aboutPageSupportsContact = (row: unknown): boolean =>
  Boolean(row && typeof row === 'object' && 'contact_title_fr' in (row as Record<string, unknown>));

export async function saveAboutPage(
  draft: AboutPageDraft,
  options?: { includeContact?: boolean },
): Promise<void> {
  const includeContact = options?.includeContact ?? true;
  const payload = {
    id: 1,
    hero_path: draft.hero_path,
    hero_url: draft.hero_path ? null : draft.hero_url.trim() ? draft.hero_url.trim() : null,
    updated_at: new Date().toISOString(),
  } as Record<string, unknown>;

  (Object.keys(draft) as (keyof AboutPageDraft)[]).forEach((key) => {
    if (key === 'hero_path' || key === 'hero_url') return;
    if (!includeContact && key.startsWith('contact_')) return;
    const value = draft[key];
    if (value === null) {
      payload[key] = null;
      return;
    }
    const text = String(value).trim();
    payload[key] = text ? text : key.endsWith('_fr') ? '' : null;
  });

  const { error } = await supabase.from('about_page').upsert(payload, { onConflict: 'id' });
  if (error) throw new Error(error.message);
}

export async function deleteAboutBlocks(ids: string[]): Promise<void> {
  if (ids.length === 0) return;
  const { error } = await supabase.from('about_blocks').delete().in('id', ids);
  if (error) throw new Error(error.message);
}

export async function uploadAboutImage(
  file: File,
  folder: 'header' | 'team' | 'donate',
): Promise<string> {
  const rawName = file.name.toLowerCase();
  const extension = rawName.includes('.') ? rawName.split('.').pop() ?? 'jpg' : 'jpg';
  const base =
    rawName
      .replace(/\.[^.]+$/, '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40) || 'photo';
  const safeExtension = extension.replace(/[^a-z0-9]/g, '') || 'jpg';
  const path = `about/${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}-${base}.${safeExtension}`;

  const { error } = await supabase.storage
    .from(ARTICLES_BUCKET)
    .upload(path, file, { upsert: false, contentType: file.type || 'image/jpeg' });

  if (error) throw new Error(error.message);
  return path;
}

export interface AboutContent {
  page: AboutPageDraft | null;
  stats: AboutBlock[];
  timeline: AboutBlock[];
  values: AboutBlock[];
  team: AboutBlock[];
  mission: AboutBlock[];
  funding: AboutBlock[];
}

export const groupBlocks = (page: AboutPageRow | null, blocks: AboutBlock[]): AboutContent => ({
  page: page ? toAboutPageDraft(page) : null,
  stats: blocks.filter((block) => block.kind === 'stat'),
  timeline: blocks.filter((block) => block.kind === 'timeline'),
  values: blocks.filter((block) => block.kind === 'value'),
  team: blocks.filter((block) => block.kind === 'team'),
  mission: blocks.filter((block) => block.kind === 'mission'),
  funding: blocks.filter((block) => block.kind === 'funding'),
});