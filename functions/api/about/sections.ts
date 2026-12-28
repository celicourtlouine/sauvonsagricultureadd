import { isSameOriginRequest, requireApprovedEditor } from '../../_auth';
import type { D1PreparedStatement, PagesFunction } from '../../_types';
import { parseBlock } from './blocks';

interface Env {
  DB: import('../../_types').D1Database;
}

const sectionFields = {
  identity: ['kicker', 'title', 'lead', 'story_kicker', 'story_title', 'story1', 'story2', 'story3', 'quote', 'quote_author'],
  work: ['mission_title', 'mission_intro', 'cta_title', 'cta_text'],
  values: ['values_kicker', 'values_intro'],
  funding: ['funding_title', 'funding_intro', 'funding_note'],
  team: ['team_title', 'team_text', 'contact_title', 'contact_address', 'contact_phone', 'contact_email', 'contact_hours'],
} as const;
const sectionKinds = {
  identity: 'stat',
  work: 'mission',
  values: 'value',
  funding: 'funding',
  team: 'team',
} as const;
type Section = keyof typeof sectionFields;
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

export const onRequestPut: PagesFunction<Env> = async (context) => {
  if (!isSameOriginRequest(context.request)) {
    return Response.json({ error: 'Origine de requête invalide.' }, { status: 403 });
  }
  const authorization = await requireApprovedEditor(context);
  if (authorization instanceof Response) return authorization;

  let statements: D1PreparedStatement[];
  try {
    const body: unknown = await context.request.json();
    if (!isRecord(body) || typeof body.section !== 'string' || !Object.prototype.hasOwnProperty.call(sectionFields, body.section)) {
      throw new Error('Section invalide.');
    }
    const section = body.section as Section;
    if (typeof body.visible !== 'boolean') throw new Error('Visibilité invalide.');
    const allowed = new Set<string>(sectionFields[section].flatMap((base) => [`${base}_fr`, `${base}_en`]));
    if (section === 'identity') {
      ['hero_path', 'hero_url', 'story_image_path', 'story_image_url'].forEach((key) => allowed.add(key));
    }
    if (!isRecord(body.fields) || Object.keys(body.fields).some((key) => !allowed.has(key))) {
      throw new Error('Champs de section invalides.');
    }
    const fields = Object.entries(body.fields).map(([key, value]) => {
      if (value !== null && (typeof value !== 'string' || value.length > 50_000)) {
        throw new Error(`Champ ${key} invalide.`);
      }
      const text = typeof value === 'string' ? value.trim() : '';
      return [key, text || (key.endsWith('_fr') ? '' : null)] as const;
    });
    if (!Array.isArray(body.blocks) || body.blocks.length > 100 ||
        !Array.isArray(body.deleted) || body.deleted.length > 100 ||
        body.deleted.some((id) => typeof id !== 'string' || !id || id.length > 128)) {
      throw new Error('Liste de blocs invalide.');
    }
    const blocks = body.blocks.map(parseBlock);
    if (blocks.some((block) => block.kind !== sectionKinds[section])) throw new Error('Type de bloc invalide.');
    const readImage = (value: unknown): string | null => {
      if (value === null || value === '') return null;
      if (typeof value !== 'string' || value.length > 2000) throw new Error('Image invalide.');
      return value.trim() || null;
    };
    const imagePath = readImage(body.image_path);
    const imageUrl = readImage(body.image_url);
    if (section !== 'work' && section !== 'values' && section !== 'funding' && (imagePath || imageUrl)) {
      throw new Error('Image de section invalide.');
    }

    statements = [];
    if (fields.length) {
      const columns = fields.map(([key]) => key);
      statements.push(context.env.DB.prepare(
        `INSERT INTO about_page (id, ${columns.join(', ')}, updated_at)
         VALUES (1, ${columns.map(() => '?').join(', ')}, ?)
         ON CONFLICT(id) DO UPDATE SET ${columns.map((key) => `${key} = excluded.${key}`).join(', ')}, updated_at = excluded.updated_at`,
      ).bind(...fields.map(([, value]) => value), new Date().toISOString()));
    }
    const now = new Date().toISOString();
    for (const block of blocks) {
      statements.push(context.env.DB.prepare(
        `INSERT INTO about_blocks (id, kind, sort_order, meta, title_fr, title_en, subtitle_fr, subtitle_en, text_fr, text_en, image_path, image_url, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET
         kind = CASE WHEN about_blocks.kind = excluded.kind THEN excluded.kind ELSE NULL END,
         sort_order = excluded.sort_order, meta = excluded.meta,
         title_fr = excluded.title_fr, title_en = excluded.title_en, subtitle_fr = excluded.subtitle_fr,
         subtitle_en = excluded.subtitle_en, text_fr = excluded.text_fr, text_en = excluded.text_en,
         image_path = excluded.image_path, image_url = excluded.image_url, updated_at = excluded.updated_at`,
      ).bind(block.id, block.kind, block.sort_order, block.meta, block.title_fr, block.title_en,
        block.subtitle_fr, block.subtitle_en, block.text_fr, block.text_en, block.image_path, block.image_url, now, now));
    }
    if (body.deleted.length) {
      statements.push(context.env.DB.prepare(
        `DELETE FROM about_blocks WHERE kind = ? AND id IN (${body.deleted.map(() => '?').join(', ')})`,
      ).bind(sectionKinds[section], ...body.deleted));
    }
    statements.push(context.env.DB.prepare(
      `INSERT INTO about_sections (section, visible, configured, image_path, image_url) VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(section) DO UPDATE SET visible = excluded.visible,
       configured = CASE WHEN excluded.visible = 1 THEN 1 ELSE about_sections.configured END,
       image_path = CASE WHEN excluded.visible = 1 THEN excluded.image_path ELSE about_sections.image_path END,
       image_url = CASE WHEN excluded.visible = 1 THEN excluded.image_url ELSE about_sections.image_url END`,
    ).bind(section, body.visible ? 1 : 0, body.visible ? 1 : 0, imagePath, imagePath ? null : imageUrl));
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : 'Section invalide.' }, { status: 400 });
  }
  try {
    await context.env.DB.batch(statements);
    return Response.json({ success: true });
  } catch (error) {
    console.error('Échec de mise à jour de la section À propos dans D1', error);
    return Response.json({ error: 'Impossible d’enregistrer la section.' }, { status: 500 });
  }
};

export const onRequestDelete: PagesFunction<Env> = async (context) => {
  if (!isSameOriginRequest(context.request)) {
    return Response.json({ error: 'Origine de requête invalide.' }, { status: 403 });
  }
  const authorization = await requireApprovedEditor(context);
  if (authorization instanceof Response) return authorization;

  let section: string;
  let image: string;
  try {
    const body: unknown = await context.request.json();
    if (!isRecord(body) || typeof body.section !== 'string' || typeof body.image !== 'string') {
      throw new Error('Image de section invalide.');
    }
    section = body.section;
    image = body.image;
    if (!((section === 'identity' && (image === 'hero' || image === 'story')) ||
      ((section === 'work' || section === 'values' || section === 'funding') && image === 'section'))) {
      throw new Error('Image de section invalide.');
    }
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : 'Image de section invalide.' }, { status: 400 });
  }

  try {
    if (section === 'identity') {
      const pathColumn = image === 'hero' ? 'hero_path' : 'story_image_path';
      const urlColumn = image === 'hero' ? 'hero_url' : 'story_image_url';
      // Une URL vide distingue une image d'en-tête retirée de l'image par défaut non configurée.
      const urlValue = image === 'hero' ? '' : null;
      await context.env.DB.batch([
        context.env.DB.prepare(
          `INSERT INTO about_page (id, ${pathColumn}, ${urlColumn}, updated_at)
           VALUES (1, NULL, ?, ?)
           ON CONFLICT(id) DO UPDATE SET ${pathColumn} = NULL, ${urlColumn} = excluded.${urlColumn}, updated_at = excluded.updated_at`,
        ).bind(urlValue, new Date().toISOString()),
      ]);
    } else {
      await context.env.DB.batch([
        context.env.DB.prepare(
          `INSERT INTO about_sections (section, visible, configured, image_path, image_url)
           VALUES (?, 1, 0, NULL, NULL)
           ON CONFLICT(section) DO UPDATE SET image_path = NULL, image_url = NULL`,
        ).bind(section),
      ]);
    }
    return Response.json({ success: true });
  } catch (error) {
    console.error('Échec de suppression de la photo À propos dans D1', error);
    return Response.json({ error: 'Impossible de retirer la photo.' }, { status: 500 });
  }
};
