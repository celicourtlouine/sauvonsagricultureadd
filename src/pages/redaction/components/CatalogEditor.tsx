import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { AboutInput, aboutInputClass, aboutLabelClass } from './about/AboutFields';
import {
  catalogImageUrl, deleteCatalogItem, fetchPartners, fetchProducts, saveCatalogItem,
  type CatalogInput, type CatalogKind, type Partner, type Product,
} from '@/lib/catalog';
import { uploadImageToR2 } from '@/lib/r2Storage';

type Item = Partner | Product;
interface FormState {
  name_fr: string;
  name_en: string;
  description_fr: string;
  description_en: string;
  image: string;
  visible: boolean;
  website: string;
  price: string;
  stock: string;
  physical: boolean;
}

const blank = (): FormState => ({
  name_fr: '', name_en: '', description_fr: '', description_en: '', image: '',
  visible: true, website: '', price: '', stock: '', physical: true,
});

export default function CatalogEditor({ kind }: { kind: CatalogKind }) {
  const isProduct = kind === 'products';
  const [items, setItems] = useState<Item[]>([]);
  const [form, setForm] = useState<FormState>(blank);
  const [id, setId] = useState<string | undefined>();
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const refresh = useCallback(async () => {
    setItems(kind === 'products' ? await fetchProducts(true) : await fetchPartners(true));
  }, [kind]);

  useEffect(() => {
    let active = true;
    const load = kind === 'products' ? fetchProducts(true) : fetchPartners(true);
    load.then((rows) => { if (active) setItems(rows); })
      .catch((caught: unknown) => {
        if (active) {
          setError(caught instanceof Error ? caught.message : 'Chargement impossible.');
          setLoadFailed(true);
        }
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [kind, attempt]);

  const patch = (change: Partial<FormState>) => setForm((current) => ({ ...current, ...change }));
  const startEditing = (item?: Item) => {
    setError('');
    setNotice('');
    setId(item?.id);
    if (!item) {
      setForm(blank());
    } else {
      const base = {
        ...blank(),
        name_fr: item.name_fr,
        name_en: item.name_en,
        description_fr: item.description_fr ?? '',
        description_en: item.description_en ?? '',
      };
      setForm('price_htg' in item ? {
        ...base, image: item.featured_image, price: String(item.price_htg),
        stock: item.stock_quantity === null ? '' : String(item.stock_quantity),
        physical: item.is_physical === 1, visible: item.status === 'published',
      } : {
        ...base, image: item.logo_url ?? '', website: item.website ?? '', visible: item.is_active === 1,
      });
    }
    setEditing(true);
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setNotice('');
    const price = Number(form.price);
    const stock = Number(form.stock);
    if (!form.name_fr.trim() || (isProduct && (!form.description_fr.trim() || !form.price.trim() ||
      !Number.isFinite(price) || price <= 0 || !form.stock.trim() || !Number.isSafeInteger(stock) || stock < 0))) {
      setError('Vérifiez les champs obligatoires, le prix et le stock.');
      return;
    }
    const data: CatalogInput = { ...form, price, stock };
    setBusy(true);
    try {
      await saveCatalogItem(kind, data, id);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Enregistrement impossible.');
      setBusy(false);
      return;
    }
    setEditing(false);
    try {
      await refresh();
      setNotice('Élément enregistré.');
    } catch (caught) {
      setError(`Élément enregistré, mais la liste n’a pas pu être actualisée : ${caught instanceof Error ? caught.message : 'erreur inconnue.'}`);
    } finally {
      setBusy(false);
    }
  };

  const remove = async (item: Item) => {
    if (!window.confirm(`Supprimer « ${item.name_fr} » ?`)) return;
    setError('');
    setNotice('');
    setBusy(true);
    try {
      await deleteCatalogItem(kind, item.id);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Suppression impossible.');
      setBusy(false);
      return;
    }
    if (item.id === id) setEditing(false);
    try {
      await refresh();
      setNotice('Élément supprimé.');
    } catch (caught) {
      setError(`Élément supprimé, mais la liste n’a pas pu être actualisée : ${caught instanceof Error ? caught.message : 'erreur inconnue.'}`);
    } finally {
      setBusy(false);
    }
  };

  const upload = async (file: File) => {
    setError('');
    setUploading(true);
    try {
      const image = await uploadImageToR2(file, isProduct ? 'products/images' : 'partners/logos');
      patch({ image });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Téléversement impossible.');
    } finally {
      setUploading(false);
    }
  };

  const image = catalogImageUrl(form.image);
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-foreground-950/10 pb-4">
        <div>
          <h2 className="font-heading text-2xl font-extrabold">{isProduct ? 'Produits de la boutique' : 'Partenaires'}</h2>
          <p className="mt-1 text-sm text-foreground-600">{isProduct ? 'Gérez le catalogue et les stocks. Les commandes et paiements ne sont pas encore disponibles.' : 'Gérez les partenaires affichés sur le site.'}</p>
        </div>
        <Link to={isProduct ? '/nos-produits' : '/partenaires'} className="border border-foreground-950/20 px-4 py-2 text-sm">Voir la page</Link>
      </div>
      {error && <p role="alert" className="text-accent-700">{error}</p>}
      {notice && <p role="status" className="text-primary-700">{notice}</p>}
      {loading ? <p role="status">Chargement…</p> : loadFailed ? (
        <button type="button" className="border px-4 py-2 text-sm" onClick={() => {
          setError('');
          setLoadFailed(false);
          setLoading(true);
          setAttempt((value) => value + 1);
        }}>Réessayer</button>
      ) : (
        <div className="space-y-3">
          {items.length === 0 && <p className="text-sm text-foreground-600">Aucun élément pour le moment.</p>}
          {items.map((item) => (
            <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 border border-foreground-950/15 p-4">
              <div><p className="font-bold">{item.name_fr}</p><p className="text-xs text-foreground-600">
                {('status' in item ? item.status === 'published' : item.is_active === 1) ? 'Visible' : 'Masqué'}
              </p></div>
              <div className="flex gap-2">
                <button type="button" disabled={busy || uploading} onClick={() => startEditing(item)} className="border px-3 py-1 text-sm disabled:opacity-40">Modifier</button>
                <button type="button" disabled={busy || uploading} onClick={() => void remove(item)} className="border border-accent-700 px-3 py-1 text-sm text-accent-700 disabled:opacity-40">Supprimer</button>
              </div>
            </div>
          ))}
          {!editing && <button type="button" disabled={busy} onClick={() => startEditing()} className="bg-primary-800 px-4 py-2 text-sm font-bold text-background-50 disabled:opacity-40">{isProduct ? 'Ajouter un produit' : 'Ajouter un partenaire'}</button>}
        </div>
      )}
      {editing && (
        <form onSubmit={submit} className="space-y-4 border border-foreground-950/15 bg-background-100 p-4">
          <h3 className="font-heading text-lg font-bold">{id ? 'Modifier' : 'Ajouter'} {isProduct ? 'un produit' : 'un partenaire'}</h3>
          <fieldset disabled={busy || uploading} className="space-y-4">
            <AboutInput id="catalog-name-fr" label="Nom français *" value={form.name_fr} maxLength={200} onChange={(value) => patch({ name_fr: value })} />
            <AboutInput id="catalog-name-en" label="Nom anglais (facultatif)" value={form.name_en} maxLength={200} onChange={(value) => patch({ name_en: value })} />
            <AboutInput id="catalog-description-fr" label={isProduct ? 'Description française *' : 'Description française'} value={form.description_fr} maxLength={5000} multiline onChange={(value) => patch({ description_fr: value })} />
            <AboutInput id="catalog-description-en" label="Description anglaise (facultative)" value={form.description_en} maxLength={5000} multiline onChange={(value) => patch({ description_en: value })} />
            {isProduct ? (
              <div className="grid gap-4 sm:grid-cols-3">
                <div><label className={aboutLabelClass} htmlFor="catalog-price">Prix en gourdes *</label>
                  <input id="catalog-price" type="number" min="0.01" step="0.01" required value={form.price} onChange={(event) => patch({ price: event.target.value })} className={aboutInputClass} /></div>
                <div><label className={aboutLabelClass} htmlFor="catalog-stock">Stock *</label>
                  <input id="catalog-stock" type="number" min="0" step="1" required value={form.stock} onChange={(event) => patch({ stock: event.target.value })} className={aboutInputClass} /></div>
                <div><label className={aboutLabelClass} htmlFor="catalog-type">Type</label>
                  <select id="catalog-type" value={form.physical ? 'physical' : 'digital'} onChange={(event) => patch({ physical: event.target.value === 'physical' })} className={aboutInputClass}>
                    <option value="physical">Physique</option><option value="digital">Numérique</option>
                  </select></div>
              </div>
            ) : <AboutInput id="catalog-website" label="Site web (facultatif)" value={form.website} maxLength={2000} onChange={(value) => patch({ website: value })} placeholder="https://…" />}
            <div>
              <label htmlFor="catalog-image" className={aboutLabelClass}>{isProduct ? 'Photo du produit' : 'Logo du partenaire'}</label>
              {image && <img src={image} alt="Aperçu" className="mt-2 max-h-40 max-w-full object-contain" />}
              <input id="catalog-image" type="file" accept="image/png,image/jpeg,image/webp" className="mt-2 block w-full text-sm"
                onChange={(event) => { const file = event.target.files?.[0]; event.target.value = ''; if (file) void upload(file); }} />
              <p className="mt-1 text-xs text-foreground-600">{uploading ? 'Téléversement…' : 'JPG, PNG ou WEBP, 5 Mo maximum.'}</p>
              {form.image && <button type="button" onClick={() => patch({ image: '' })} className="mt-2 text-sm text-accent-700 underline">Retirer l’image</button>}
            </div>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.visible} onChange={(event) => patch({ visible: event.target.checked })} /> Visible sur le site</label>
          </fieldset>
          <p className="text-xs text-foreground-600">Les modifications, y compris le retrait d’une image, prennent effet à l’enregistrement.</p>
          <div className="flex flex-wrap gap-3">
            <button type="submit" disabled={busy || uploading} className="bg-primary-800 px-4 py-2 text-sm font-bold text-background-50 disabled:opacity-40">{busy ? 'Enregistrement…' : 'Enregistrer'}</button>
            <button type="button" disabled={busy || uploading} onClick={() => setEditing(false)} className="border px-4 py-2 text-sm disabled:opacity-40">Annuler</button>
          </div>
        </form>
      )}
    </div>
  );
}
