import { requestApi } from '@/lib/apiClient';
import { resolveR2ImageUrl } from '@/lib/r2Storage';

export type CatalogKind = 'partners' | 'products';

interface BaseItem {
  id: string;
  name_fr: string;
  name_en: string;
  description_fr: string | null;
  description_en: string | null;
}

export interface Partner extends BaseItem {
  website: string | null;
  logo_url: string | null;
  is_active: number;
}

export interface Product extends BaseItem {
  price_htg: number;
  stock_quantity: number | null;
  stock_reserved: number | null;
  is_physical: number;
  featured_image: string;
  status: 'draft' | 'published' | 'archived';
}

export interface CatalogInput {
  name_fr: string;
  name_en: string;
  description_fr: string;
  description_en: string;
  image: string;
  visible: boolean;
  website: string;
  price: number;
  stock: number;
  physical: boolean;
}

export async function fetchPartners(editor = false): Promise<Partner[]> {
  const result = await requestApi<{ data: Partner[] }>(`/api/catalog/partners${editor ? '?editor=true' : ''}`);
  if (!Array.isArray(result.data)) throw new Error('Réponse de la liste des partenaires invalide.');
  return result.data;
}

export async function fetchProducts(editor = false): Promise<Product[]> {
  const result = await requestApi<{ data: Product[] }>(`/api/catalog/products${editor ? '?editor=true' : ''}`);
  if (!Array.isArray(result.data)) throw new Error('Réponse de la liste des produits invalide.');
  return result.data;
}

export async function saveCatalogItem(kind: CatalogKind, data: CatalogInput, id?: string): Promise<void> {
  const result = await requestApi<{ success: boolean }>(`/api/catalog/${kind}${id ? `?id=${encodeURIComponent(id)}` : ''}`, {
    method: id ? 'PUT' : 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (result.success !== true) throw new Error('Réponse de sauvegarde invalide.');
}

export async function deleteCatalogItem(kind: CatalogKind, id: string): Promise<void> {
  const result = await requestApi<{ success: boolean }>(`/api/catalog/${kind}?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
  if (result.success !== true) throw new Error('Réponse de suppression invalide.');
}

export function catalogImageUrl(value: string | null | undefined): string | null {
  if (!value) return null;
  if (value.startsWith('r2:')) return resolveR2ImageUrl(value);
  try {
    return new URL(value).protocol === 'https:' ? value : null;
  } catch {
    return null;
  }
}
