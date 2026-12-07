import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import {
  articleImageUrl,
  uploadGalleryImage,
  type GalleryItem,
} from '@/lib/articles';

interface Props {
  items: GalleryItem[];
  onChange: (items: GalleryItem[]) => void;
  isReportage?: boolean;
}

interface EditorItem {
  path: string | null;
  url: string | null;
  caption_fr: string;
  caption_en: string;
  credit: string;
  preview: string;
}

const MAX_SIZE = 5 * 1024 * 1024;

const toEditorItems = (items: GalleryItem[]): EditorItem[] =>
  items.map((item) => ({
    path: item.path ?? null,
    url: item.url ?? null,
    caption_fr: item.caption_fr ?? '',
    caption_en: item.caption_en ?? '',
    credit: item.credit ?? '',
    preview: item.url ?? '',
  }));

const toPayload = (items: EditorItem[]): GalleryItem[] =>
  items.map((item) => ({
    path: item.path,
    url: item.url,
    caption_fr: item.caption_fr.trim() ? item.caption_fr.trim() : null,
    caption_en: item.caption_en.trim() ? item.caption_en.trim() : null,
    credit: item.credit.trim() ? item.credit.trim() : null,
  }));

const inputClass =
  'box-border mt-1.5 w-full border border-foreground-950/20 bg-background-50 px-2.5 py-2 text-xs text-foreground-900 placeholder:text-foreground-400 focus:border-primary-600 focus:outline-none';

export default function GalleryEditor({ items, onChange, isReportage = false }: Props) {
  const [list, setList] = useState<EditorItem[]>(() => toEditorItems(items));
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const pathsKey = items.map((item) => `${item.path ?? ''}|${item.url ?? ''}`).join('::');

  useEffect(() => {
    let active = true;
    const resolve = async () => {
      const base = toEditorItems(items);
      const previews = await Promise.all(
        base.map(async (item) =>
          item.path ? articleImageUrl({ image_path: item.path, image_url: item.url }) : item.preview,
        ),
      );
      if (active) setList(base.map((item, index) => ({ ...item, preview: previews[index] })));
    };
    void resolve();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathsKey]);

  const commit = (next: EditorItem[]) => {
    setList(next);
    onChange(toPayload(next));
  };

  const onFiles = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    event.target.value = '';
    if (files.length === 0) return;

    setError('');
    setUploading(true);
    const added: EditorItem[] = [];
    try {
      for (const file of files) {
        if (!file.type.startsWith('image/')) {
          setError('Seules les images sont acceptées.');
          continue;
        }
        if (file.size > MAX_SIZE) {
          setError(`« ${file.name} » dépasse 5 Mo et a été ignoré.`);
          continue;
        }
        const path = await uploadGalleryImage(file);
        added.push({
          path,
          url: null,
          caption_fr: '',
          caption_en: '',
          credit: '',
          preview: URL.createObjectURL(file),
        });
      }
      if (added.length > 0) {
        const next = [...list, ...added];
        commit(next);
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Téléversement impossible.');
    } finally {
      setUploading(false);
    }
  };

  const updateItem = (index: number, patch: Partial<EditorItem>) => {
    commit(list.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  };

  const removeItem = (index: number) => {
    commit(list.filter((_, i) => i !== index));
  };

  const moveItem = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= list.length) return;
    const next = [...list];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    commit(next);
  };

  return (
    <div className="border border-foreground-950/15 px-4 py-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="block font-label text-[10px] font-extrabold uppercase tracking-[0.16em] text-foreground-600">
            {isReportage ? 'Photos du reportage (série)' : 'Photos de l’article (galerie)'}
          </span>
          <p className="mt-1 max-w-xl text-xs leading-relaxed text-foreground-500">
            {list.length === 0
              ? isReportage
                ? 'Aucune photo pour l’instant. Une série de 6 à 20 images avec légendes donne toute sa force au reportage.'
                : 'Aucune photo. Elles s’affichent en galerie sous le texte, et le bouton « Photo » du texte permet de les placer au milieu des paragraphes.'
              : `${list.length} photo${list.length > 1 ? 's' : ''} — ${isReportage ? 'la série s’affiche sous le texte du reportage' : 'la galerie apparaît sous le texte'}, et le numéro de chaque photo correspond au bouton « Photo » du texte.`}
          </p>
        </div>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="inline-flex items-center gap-2 whitespace-nowrap border border-foreground-950/20 px-3 py-2 font-label text-[10px] font-extrabold uppercase tracking-[0.14em] text-foreground-700 transition-colors hover:border-primary-600 hover:text-primary-700 disabled:opacity-60 cursor-pointer"
        >
          <span className="flex h-4 w-4 items-center justify-center">
            <i className={uploading ? 'ri-loader-4-line animate-spin' : 'ri-image-add-line'} />
          </span>
          {uploading ? 'Téléversement…' : 'Ajouter des photos'}
        </button>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        multiple
        onChange={(event) => void onFiles(event)}
        className="sr-only"
      />

      {error && (
        <p role="alert" className="mt-3 border-l-2 border-accent-600 bg-accent-50 px-2.5 py-1.5 text-xs text-accent-800">
          {error}
        </p>
      )}

      {list.length > 0 && (
        <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {list.map((item, index) => (
            <li key={`${item.path ?? item.preview}-${index}`} className="border border-foreground-950/10 bg-background-50">
              <div className="relative h-36 w-full overflow-hidden bg-background-100">
                {item.preview ? (
                  <img
                    src={item.preview}
                    alt={item.caption_fr || `Photo ${index + 1}`}
                    title={item.caption_fr || `Photo ${index + 1}`}
                    className="h-full w-full object-cover object-top"
                  />
                ) : (
                  <span className="flex h-full w-full items-center justify-center text-xl text-foreground-300">
                    <i className="ri-image-line" />
                  </span>
                )}
                <span className="absolute left-0 top-0 bg-foreground-950/80 px-2 py-0.5 font-label text-[10px] font-bold text-background-50">
                  {index + 1}
                </span>
              </div>
              <div className="space-y-2 p-2.5">
                <input
                  type="text"
                  value={item.caption_fr}
                  onChange={(event) => updateItem(index, { caption_fr: event.target.value })}
                  placeholder="Légende (français)"
                  className={inputClass}
                />
                <input
                  type="text"
                  value={item.caption_en}
                  onChange={(event) => updateItem(index, { caption_en: event.target.value })}
                  placeholder="Caption (English, optionnel)"
                  className={inputClass}
                />
                <input
                  type="text"
                  value={item.credit}
                  onChange={(event) => updateItem(index, { credit: event.target.value })}
                  placeholder="Crédit photo (ex. © Nadège Pierre-Louis / AFP)"
                  className={inputClass}
                />
                <p className="text-[10px] leading-relaxed text-foreground-500">
                  La légende s’affiche sous la photo, le crédit juste en dessous en petits caractères.
                </p>
                <div className="flex items-center justify-between gap-1">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => moveItem(index, -1)}
                      disabled={index === 0}
                      aria-label="Monter la photo"
                      className="flex h-7 w-7 items-center justify-center border border-foreground-950/15 text-foreground-600 hover:border-primary-600 hover:text-primary-700 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <i className="ri-arrow-up-line" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveItem(index, 1)}
                      disabled={index === list.length - 1}
                      aria-label="Descendre la photo"
                      className="flex h-7 w-7 items-center justify-center border border-foreground-950/15 text-foreground-600 hover:border-primary-600 hover:text-primary-700 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <i className="ri-arrow-down-line" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(index)}
                    className="inline-flex items-center gap-1 whitespace-nowrap px-2 py-1 font-label text-[10px] font-extrabold uppercase tracking-[0.12em] text-accent-700 hover:text-accent-900 cursor-pointer"
                  >
                    <i className="ri-delete-bin-line" /> Retirer
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}