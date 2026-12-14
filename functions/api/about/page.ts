import { isSameOriginRequest, requireApprovedEditor } from '../../_auth';
import type { PagesFunction } from '../../_types';

interface Env {
  DB: import('../../_types').D1Database;
}

const PAGE_COLUMNS = new Set([
  'tagline_fr', 'tagline_en', 'kicker_fr', 'kicker_en', 'title_fr', 'title_en',
  'lead_fr', 'lead_en', 'hero_path', 'hero_url', 'story_image_path', 'story_image_url',
  'story_kicker_fr', 'story_kicker_en', 'story_title_fr', 'story_title_en',
  'story1_fr', 'story1_en', 'story2_fr', 'story2_en', 'story3_fr', 'story3_en',
  'quote_fr', 'quote_en', 'quote_author_fr', 'quote_author_en',
  'stats_kicker_fr', 'stats_kicker_en', 'values_kicker_fr', 'values_kicker_en',
  'values_intro_fr', 'values_intro_en', 'mission_title_fr', 'mission_title_en',
  'mission_intro_fr', 'mission_intro_en', 'funding_title_fr', 'funding_title_en',
  'funding_intro_fr', 'funding_intro_en', 'funding_note_fr', 'funding_note_en',
  'team_title_fr', 'team_title_en', 'team_text_fr', 'team_text_en',
  'cta_title_fr', 'cta_title_en', 'cta_text_fr', 'cta_text_en',
  'contact_title_fr', 'contact_title_en', 'contact_address_fr', 'contact_address_en',
  'contact_phone_fr', 'contact_phone_en', 'contact_email_fr', 'contact_email_en',
  'contact_hours_fr', 'contact_hours_en',
]);

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

export const onRequestPut: PagesFunction<Env> = async (context) => {
  if (!isSameOriginRequest(context.request)) {
    return Response.json({ error: 'Origine de requête invalide.' }, { status: 403 });
  }
  const authorization = await requireApprovedEditor(context);
  if (authorization instanceof Response) return authorization;

  let fields: [string, string | null][];
  try {
    const body: unknown = await context.request.json();
    if (!isRecord(body)) return Response.json({ error: 'Contenu À propos invalide.' }, { status: 400 });

    fields = Object.entries(body).filter(([key]) => PAGE_COLUMNS.has(key)).map(([key, value]) => {
      const maxLength = key.startsWith('tagline_') ? 64 : 50_000;
      if (value !== null && (typeof value !== 'string' || value.length > maxLength)) {
        throw new Error(`Champ ${key} invalide.`);
      }
      if (key === 'tagline_fr' && (typeof value !== 'string' || !value.trim())) {
        throw new Error('L’accroche en français ne peut pas être vide.');
      }
      return [key, typeof value === 'string' ? value.trim() || null : null];
    });
    if (fields.length === 0) {
      return Response.json({ error: 'Aucun champ À propos à enregistrer.' }, { status: 400 });
    }
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : 'Contenu À propos invalide.' },
      { status: 400 },
    );
  }

  const now = new Date().toISOString();
  const columns = fields.map(([key]) => key);
  const values = fields.map(([, value]) => value);
  const insertColumns = ['id', ...columns, 'updated_at'];
  const placeholders = insertColumns.map(() => '?').join(', ');
  const updates = [...columns, 'updated_at']
    .map((column) => `${column} = excluded.${column}`)
    .join(', ');

  try {
    await context.env.DB.prepare(
      `INSERT INTO about_page (${insertColumns.join(', ')})
       VALUES (${placeholders})
       ON CONFLICT(id) DO UPDATE SET ${updates}`,
    )
      .bind(1, ...values, now)
      .run();
    return Response.json({ success: true });
  } catch (error) {
    console.error('Échec de mise à jour de la page À propos dans D1', error);
    return Response.json({ error: 'Impossible d’enregistrer la page À propos.' }, { status: 500 });
  }
};
