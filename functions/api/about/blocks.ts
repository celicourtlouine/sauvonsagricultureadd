import { isSameOriginRequest, requireApprovedEditor } from '../../_auth';
import type { D1PreparedStatement, PagesFunction } from '../../_types';

interface Env {
  DB: import('../../_types').D1Database;
}

const BLOCK_KINDS = new Set([
  'stat',
  'timeline',
  'value',
  'team',
  'mission',
  'funding',
  'donate',
]);

export interface AboutBlockInput {
  id: string;
  kind: string;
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

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const getText = (
  value: unknown,
  field: string,
  maxLength: number,
  optional = false,
): string | null => {
  if (optional && (value === null || value === undefined || value === '')) return null;
  if (typeof value !== 'string' || value.length > maxLength) {
    throw new Error(`Champ ${field} invalide.`);
  }
  return value.trim();
};

export const parseBlock = (value: unknown): AboutBlockInput => {
  if (!isRecord(value)) throw new Error('Bloc À propos invalide.');
  const kind = typeof value.kind === 'string' ? value.kind : '';
  if (!BLOCK_KINDS.has(kind)) throw new Error('Type de bloc invalide.');
  const sortOrder = value.sort_order;
  if (
    typeof sortOrder !== 'number' ||
    !Number.isInteger(sortOrder) ||
    sortOrder < 0 ||
    sortOrder > 10_000
  ) {
    throw new Error('Ordre de bloc invalide.');
  }
  const id = typeof value.id === 'string' && value.id ? value.id : crypto.randomUUID();
  if (id.length > 128) throw new Error('Identifiant de bloc invalide.');

  return {
    id,
    kind,
    sort_order: sortOrder,
    meta: getText(value.meta, 'meta', 2_000) ?? '',
    title_fr: getText(value.title_fr, 'title_fr', 2_000) ?? '',
    title_en: getText(value.title_en, 'title_en', 2_000, true),
    subtitle_fr: getText(value.subtitle_fr, 'subtitle_fr', 2_000) ?? '',
    subtitle_en: getText(value.subtitle_en, 'subtitle_en', 2_000, true),
    text_fr: getText(value.text_fr, 'text_fr', 20_000) ?? '',
    text_en: getText(value.text_en, 'text_en', 20_000, true),
    image_path: getText(value.image_path, 'image_path', 1_000, true),
    image_url: getText(value.image_url, 'image_url', 2_000, true),
  };
};

export const onRequestPut: PagesFunction<Env> = async (context) => {
  if (!isSameOriginRequest(context.request)) {
    return Response.json({ error: 'Origine de requête invalide.' }, { status: 403 });
  }
  const authorization = await requireApprovedEditor(context);
  if (authorization instanceof Response) return authorization;

  let blocks: AboutBlockInput[];
  try {
    const body: unknown = await context.request.json();
    if (!isRecord(body) || !Array.isArray(body.blocks) || body.blocks.length > 100) {
      return Response.json({ error: 'Liste de blocs invalide.' }, { status: 400 });
    }
    blocks = body.blocks.map(parseBlock);
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : 'Liste de blocs invalide.' },
      { status: 400 },
    );
  }

  const now = new Date().toISOString();
  const statements: D1PreparedStatement[] = blocks.map((block) =>
    context.env.DB.prepare(
      `INSERT INTO about_blocks (
        id, kind, sort_order, meta, title_fr, title_en, subtitle_fr, subtitle_en,
        text_fr, text_en, image_path, image_url, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        kind = excluded.kind, sort_order = excluded.sort_order, meta = excluded.meta,
        title_fr = excluded.title_fr, title_en = excluded.title_en,
        subtitle_fr = excluded.subtitle_fr, subtitle_en = excluded.subtitle_en,
        text_fr = excluded.text_fr, text_en = excluded.text_en,
        image_path = excluded.image_path, image_url = excluded.image_url,
        updated_at = excluded.updated_at`,
    ).bind(
      block.id,
      block.kind,
      block.sort_order,
      block.meta,
      block.title_fr,
      block.title_en,
      block.subtitle_fr,
      block.subtitle_en,
      block.text_fr,
      block.text_en,
      block.image_path,
      block.image_url,
      now,
      now,
    ),
  );

  try {
    if (statements.length > 0) await context.env.DB.batch(statements);
    return Response.json({ success: true });
  } catch (error) {
    console.error('Échec de mise à jour des blocs dans D1', error);
    return Response.json({ error: 'Impossible d’enregistrer les blocs.' }, { status: 500 });
  }
};

export const onRequestDelete: PagesFunction<Env> = async (context) => {
  if (!isSameOriginRequest(context.request)) {
    return Response.json({ error: 'Origine de requête invalide.' }, { status: 403 });
  }
  const authorization = await requireApprovedEditor(context);
  if (authorization instanceof Response) return authorization;

  let ids: string[];
  try {
    const body: unknown = await context.request.json();
    if (
      !isRecord(body) ||
      !Array.isArray(body.ids) ||
      body.ids.length > 100 ||
      body.ids.some((id) => typeof id !== 'string' || id.length > 128)
    ) {
      return Response.json({ error: 'Liste d’identifiants invalide.' }, { status: 400 });
    }
    ids = [...new Set(body.ids.filter((id): id is string => typeof id === 'string'))];
  } catch {
    return Response.json({ error: 'Données JSON invalides.' }, { status: 400 });
  }

  if (ids.length === 0) return Response.json({ success: true });
  const placeholders = ids.map(() => '?').join(', ');
  try {
    await context.env.DB.prepare(`DELETE FROM about_blocks WHERE id IN (${placeholders})`)
      .bind(...ids)
      .run();
    return Response.json({ success: true });
  } catch (error) {
    console.error('Échec de suppression des blocs dans D1', error);
    return Response.json({ error: 'Impossible de supprimer les blocs.' }, { status: 500 });
  }
};
