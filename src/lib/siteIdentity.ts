import { supabase } from '@/lib/supabaseClient';

/**
 * Accroche affichée sous le logo du site.
 * Elle est stockée dans la fiche de contenu du site, aux côtés de la page À propos,
 * de façon à pouvoir être modifiée depuis l'espace rédaction sans redéploiement.
 */
export interface SiteIdentity {
  taglineFr: string;
  taglineEn: string;
}

export const TAGLINE_MAX = 64;

export const defaultSiteIdentity: SiteIdentity = {
  taglineFr: 'Un autre narratif du monde agricole',
  taglineEn: 'Another narrative of the farming world',
};

export const taglineSuggestions: SiteIdentity[] = [
  {
    taglineFr: 'Un autre narratif du monde agricole',
    taglineEn: 'Another narrative of the farming world',
  },
  { taglineFr: 'Les voix du monde agricole', taglineEn: 'The voices of the farming world' },
  {
    taglineFr: 'La terre, les récoltes, ceux qui la travaillent',
    taglineEn: 'The land, the harvest, the people who work it',
  },
  { taglineFr: 'Comprendre la terre, servir ceux qui la cultivent', taglineEn: 'Understand the land, serve those who farm it' },
  { taglineFr: 'L’agriculture haïtienne, de la terre à la table', taglineEn: 'Haitian farming, from soil to table' },
  { taglineFr: 'Enquêtes et reportages sur le monde paysan', taglineEn: 'Reports and investigations on rural life' },
];

interface TaglineRow {
  tagline_fr: string | null;
  tagline_en: string | null;
}

let cached: SiteIdentity = defaultSiteIdentity;
let loaded = false;
let inFlight: Promise<SiteIdentity> | null = null;
const listeners = new Set<(value: SiteIdentity) => void>();

const emit = (value: SiteIdentity) => {
  cached = value;
  loaded = true;
  listeners.forEach((listener) => listener(value));
};

const normalize = (row: TaglineRow | null): SiteIdentity => ({
  taglineFr: row?.tagline_fr?.trim() ? row.tagline_fr.trim() : defaultSiteIdentity.taglineFr,
  taglineEn: row?.tagline_en?.trim() ? row.tagline_en.trim() : defaultSiteIdentity.taglineEn,
});

export function subscribeSiteIdentity(listener: (value: SiteIdentity) => void): () => void {
  listeners.add(listener);
  listener(cached);
  return () => {
    listeners.delete(listener);
  };
}

export function getCachedSiteIdentity(): SiteIdentity {
  return cached;
}

export async function loadSiteIdentity(force = false): Promise<SiteIdentity> {
  if (!force && loaded) return cached;
  if (!force && inFlight) return inFlight;

  const request = (async () => {
    try {
      const { data, error } = await supabase
        .from('about_page')
        .select('tagline_fr, tagline_en')
        .eq('id', 1)
        .maybeSingle();
      if (error) throw new Error(error.message);
      const value = normalize((data as TaglineRow | null) ?? null);
      emit(value);
      return value;
    } catch {
      loaded = true;
      return cached;
    } finally {
      inFlight = null;
    }
  })();

  inFlight = request;
  return request;
}

export async function saveSiteIdentity(next: SiteIdentity): Promise<void> {
  const taglineFr = next.taglineFr.trim();
  const taglineEn = next.taglineEn.trim();

  if (!taglineFr) {
    throw new Error('L’accroche en français ne peut pas être vide.');
  }

  const { data, error } = await supabase
    .from('about_page')
    .update({
      tagline_fr: taglineFr.slice(0, TAGLINE_MAX),
      tagline_en: taglineEn ? taglineEn.slice(0, TAGLINE_MAX) : null,
      updated_at: new Date().toISOString(),
    })
    .eq('id', 1)
    .select('id');

  if (error) throw new Error(error.message);
  if (!data || data.length === 0) {
    throw new Error(
      'Enregistrement refusé : seul un compte rédacteur validé peut modifier l’accroche du site.',
    );
  }

  emit(normalize({ tagline_fr: taglineFr, tagline_en: taglineEn || null }));
}