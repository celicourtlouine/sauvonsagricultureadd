import { isSameOriginRequest, requireApprovedEditor } from '../_auth';
import type { D1Database, PagesFunction } from '../_types';

interface Env {
  DB: D1Database;
}

interface Section {
  id: string;
  title_fr: string;
  title_en: string | null;
  body_fr: string;
  body_en: string | null;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  try {
    const result = await env.DB.prepare(
      'SELECT id, title_fr, title_en, body_fr, body_en FROM editorial_standards ORDER BY sort_order, id',
    ).all();
    return Response.json({ sections: result.results });
  } catch (error) {
    console.error('Échec de lecture des normes journalistiques dans D1', error);
    return Response.json({ error: 'Impossible de charger les normes journalistiques.' }, { status: 500 });
  }
};

export const onRequestPut: PagesFunction<Env> = async (context) => {
  if (!isSameOriginRequest(context.request)) {
    return Response.json({ error: 'Origine de requête invalide.' }, { status: 403 });
  }
  const authorization = await requireApprovedEditor(context);
  if (authorization instanceof Response) return authorization;

  let sections: Section[];
  try {
    const body: unknown = await context.request.json();
    if (!isRecord(body) || !Array.isArray(body.sections) || body.sections.length > 100) {
      throw new Error('Liste de sections invalide.');
    }
    const ids = new Set<string>();
    sections = body.sections.map((item: unknown) => {
      if (!isRecord(item) || typeof item.id !== 'string' || !item.id.trim() || item.id.length > 128 ||
        typeof item.title_fr !== 'string' || !item.title_fr.trim() || item.title_fr.length > 300 ||
        typeof item.body_fr !== 'string' || !item.body_fr.trim() || item.body_fr.length > 50000 ||
        typeof item.title_en !== 'string' || item.title_en.length > 300 ||
        typeof item.body_en !== 'string' || item.body_en.length > 50000 || ids.has(item.id)) {
        throw new Error('Chaque section doit avoir un titre et un texte français valides.');
      }
      ids.add(item.id);
      return {
        id: item.id,
        title_fr: item.title_fr.trim(),
        title_en: item.title_en.trim() || null,
        body_fr: item.body_fr.trim(),
        body_en: item.body_en.trim() || null,
      };
    });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : 'Sections invalides.' }, { status: 400 });
  }

  try {
    const statements = [context.env.DB.prepare('DELETE FROM editorial_standards')];
    sections.forEach((section, index) => {
      statements.push(context.env.DB.prepare(
        'INSERT INTO editorial_standards (id, sort_order, title_fr, title_en, body_fr, body_en) VALUES (?, ?, ?, ?, ?, ?)',
      ).bind(section.id, index, section.title_fr, section.title_en, section.body_fr, section.body_en));
    });
    await context.env.DB.batch(statements);
    return Response.json({ success: true });
  } catch (error) {
    console.error('Échec de sauvegarde des normes journalistiques dans D1', error);
    return Response.json({ error: 'Impossible d’enregistrer les normes journalistiques.' }, { status: 500 });
  }
};
