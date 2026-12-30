import { isSameOriginRequest, requireApprovedEditor } from '../../_auth';
import type { D1Database, D1Row, PagesFunction } from '../../_types';

interface Env { DB: D1Database }
type Kind = 'partners' | 'products';

function kindFromRequest(request: Request): Kind | null {
  const kind = new URL(request.url).pathname.split('/').pop();
  return kind === 'partners' || kind === 'products' ? kind : null;
}

function text(value: unknown, label: string, limit: number, required = false): string {
  if (typeof value !== 'string' || value.length > limit || (required && !value.trim())) {
    throw new Error(`Champ ${label} invalide.`);
  }
  return value.trim();
}

function image(value: unknown, kind: Kind): string {
  const result = text(value, 'image', 2000);
  if (!result) return '';
  const folder = kind === 'partners' ? 'partners/logos' : 'products/images';
  if (new RegExp(`^r2:${folder}/[0-9a-f-]{36}\\.(jpg|png|webp)$`, 'i').test(result)) return result;
  try {
    if (new URL(result).protocol === 'https:') return result;
  } catch {
    throw new Error('Adresse d’image invalide.');
  }
  throw new Error('Adresse d’image invalide.');
}

function website(value: unknown): string {
  const result = text(value, 'site web', 2000);
  if (!result) return '';
  try {
    const url = new URL(result);
    if (url.protocol === 'https:' || url.protocol === 'http:') return result;
  } catch {
    throw new Error('Adresse du site web invalide.');
  }
  throw new Error('Adresse du site web invalide.');
}

function parse(body: unknown, kind: Kind) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Error('Données invalides.');
  const fields = body as Record<string, unknown>;
  const nameFr = text(fields.name_fr, 'nom français', 200, true);
  const nameEn = text(fields.name_en, 'nom anglais', 200) || nameFr;
  const descriptionFr = text(fields.description_fr, 'description française', 5000, kind === 'products');
  const descriptionEn = text(fields.description_en, 'description anglaise', 5000) || descriptionFr;
  const imagePath = image(fields.image, kind);
  if (typeof fields.visible !== 'boolean') throw new Error('Visibilité invalide.');
  if (kind === 'partners') {
    return { nameFr, nameEn, descriptionFr, descriptionEn, imagePath, visible: fields.visible,
      website: website(fields.website), price: 0, stock: 0, physical: false };
  }
  if (typeof fields.price !== 'number' || !Number.isFinite(fields.price) || fields.price <= 0 ||
      fields.price > 1000000000 || typeof fields.stock !== 'number' || !Number.isSafeInteger(fields.stock) || fields.stock < 0 ||
      fields.stock > 1000000000 || typeof fields.physical !== 'boolean') {
    throw new Error('Prix, stock ou type de produit invalide.');
  }
  return { nameFr, nameEn, descriptionFr, descriptionEn, imagePath, visible: fields.visible,
    website: '', price: fields.price, stock: fields.stock, physical: fields.physical };
}

async function find(db: D1Database, kind: Kind, id: string): Promise<D1Row | null> {
  const query = kind === 'partners'
    ? 'SELECT * FROM partners WHERE id = ?'
    : 'SELECT * FROM products WHERE id = ? AND is_deleted = 0';
  const { results } = await db.prepare(query).bind(id).all();
  return results[0] ?? null;
}

export const onRequestGet: PagesFunction<Env> = async (context) => {
  const kind = kindFromRequest(context.request);
  if (!kind) return Response.json({ error: 'Catalogue introuvable.' }, { status: 404 });
  const editor = new URL(context.request.url).searchParams.get('editor') === 'true';
  if (editor) {
    const auth = await requireApprovedEditor(context);
    if (auth instanceof Response) return auth;
  }
  try {
    const query = kind === 'partners'
      ? `SELECT id, name_fr, name_en, description_fr, description_en, website, logo_url, is_active FROM partners ${editor ? '' : 'WHERE is_active = 1'} ORDER BY sort_order, name_fr, id`
      : `SELECT id, name_fr, name_en, description_fr, description_en, price_htg, stock_quantity, stock_reserved, is_physical, featured_image, status FROM products WHERE is_deleted = 0 ${editor ? '' : "AND status = 'published'"} ORDER BY created_at DESC, id`;
    const { results } = await context.env.DB.prepare(query).all();
    return Response.json({ data: results });
  } catch (error) {
    console.error('Échec de lecture du catalogue dans D1', error);
    return Response.json({ error: 'Impossible de charger le catalogue.' }, { status: 500 });
  }
};

async function authorize(context: Parameters<PagesFunction<Env>>[0]) {
  if (!isSameOriginRequest(context.request)) return Response.json({ error: 'Origine de requête invalide.' }, { status: 403 });
  return requireApprovedEditor(context);
}

async function save(context: Parameters<PagesFunction<Env>>[0], update: boolean): Promise<Response> {
  const kind = kindFromRequest(context.request);
  if (!kind) return Response.json({ error: 'Catalogue introuvable.' }, { status: 404 });
  const auth = await authorize(context);
  if (auth instanceof Response) return auth;
  let data: ReturnType<typeof parse>;
  try {
    data = parse(await context.request.json(), kind);
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : 'Données invalides.' }, { status: 400 });
  }
  const id = update ? new URL(context.request.url).searchParams.get('id') : crypto.randomUUID();
  if (!id || id.length > 128) return Response.json({ error: 'Identifiant invalide.' }, { status: 400 });
  const now = new Date().toISOString();
  try {
    const existing = update ? await find(context.env.DB, kind, id) : null;
    if (update && !existing) return Response.json({ error: 'Élément introuvable.' }, { status: 404 });
    if (kind === 'partners') {
      if (update) {
        await context.env.DB.prepare(
          'UPDATE partners SET name_fr=?, name_en=?, description_fr=?, description_en=?, logo_url=?, website=?, is_active=?, updated_at=? WHERE id=?',
        ).bind(data.nameFr, data.nameEn, data.descriptionFr, data.descriptionEn, data.imagePath, data.website,
          data.visible ? 1 : 0, now, id).run();
      } else {
        await context.env.DB.prepare(
          'INSERT INTO partners (id, slug, name_fr, name_en, description_fr, description_en, logo_url, website, partner_type, is_active, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        ).bind(id, id, data.nameFr, data.nameEn, data.descriptionFr, data.descriptionEn, data.imagePath, data.website,
          'other', data.visible ? 1 : 0, now, now).run();
      }
    } else {
      if (update) {
        const reserved = Number(existing?.stock_reserved ?? 0);
        if (data.stock < reserved) return Response.json({ error: 'Le stock ne peut pas être inférieur au stock réservé.' }, { status: 400 });
        await context.env.DB.prepare(
          `UPDATE products SET name_fr=?, name_en=?, description_fr=?, description_en=?, featured_image=?, price_htg=?,
            stock_quantity=?, is_physical=?, status=?, published_at=CASE WHEN ? = 'published' THEN COALESCE(published_at, ?) ELSE published_at END,
            updated_at=? WHERE id=? AND is_deleted=0`,
        ).bind(data.nameFr, data.nameEn, data.descriptionFr, data.descriptionEn, data.imagePath, data.price, data.stock,
          data.physical ? 1 : 0, data.visible ? 'published' : 'draft', data.visible ? 'published' : 'draft', now, now, id).run();
      } else {
        await context.env.DB.prepare(
          `INSERT INTO products (id, slug, name_fr, name_en, description_fr, description_en, category_id, price_htg,
            stock_quantity, type, featured_image, features, is_physical, status, creator_id, created_at, updated_at, published_at)
            VALUES (?, ?, ?, ?, ?, ?, 'cat-general', ?, ?, 'other', ?, '{"fr":[],"en":[]}', ?, ?, ?, ?, ?, ?)`,
        ).bind(id, id, data.nameFr, data.nameEn, data.descriptionFr, data.descriptionEn, data.price, data.stock,
          data.imagePath, data.physical ? 1 : 0, data.visible ? 'published' : 'draft', auth.user.id, now, now,
          data.visible ? now : null).run();
      }
    }
    if (!(await find(context.env.DB, kind, id))) throw new Error('Élément enregistré mais impossible à relire.');
    return Response.json({ success: true, id }, { status: update ? 200 : 201 });
  } catch (error) {
    console.error('Échec de sauvegarde du catalogue dans D1', error);
    return Response.json({ error: 'Impossible d’enregistrer cet élément.' }, { status: 500 });
  }
}

export const onRequestPost: PagesFunction<Env> = (context) => save(context, false);
export const onRequestPut: PagesFunction<Env> = (context) => save(context, true);

export const onRequestDelete: PagesFunction<Env> = async (context) => {
  const kind = kindFromRequest(context.request);
  if (!kind) return Response.json({ error: 'Catalogue introuvable.' }, { status: 404 });
  const auth = await authorize(context);
  if (auth instanceof Response) return auth;
  const id = new URL(context.request.url).searchParams.get('id');
  if (!id || id.length > 128) return Response.json({ error: 'Identifiant invalide.' }, { status: 400 });
  try {
    if (!(await find(context.env.DB, kind, id))) return Response.json({ error: 'Élément introuvable.' }, { status: 404 });
    const query = kind === 'partners' ? 'DELETE FROM partners WHERE id = ?' : 'UPDATE products SET is_deleted = 1 WHERE id = ? AND is_deleted = 0';
    await context.env.DB.prepare(query).bind(id).run();
    return Response.json({ success: true });
  } catch (error) {
    console.error('Échec de suppression dans D1', error);
    return Response.json({ error: 'Impossible de supprimer cet élément.' }, { status: 500 });
  }
};
