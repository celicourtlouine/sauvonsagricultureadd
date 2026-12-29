import { useRef, useState } from 'react';
import { ArticleBody } from '@/lib/richText';

interface Props {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
  photoCount?: number;
  placeholder?: string;
  lang?: 'fr' | 'en';
  allowPhotos?: boolean;
}

const toolButton =
  'inline-flex h-8 items-center gap-1.5 whitespace-nowrap border border-foreground-950/15 px-2.5 font-label text-[11px] font-bold text-foreground-700 transition-colors hover:border-primary-600 hover:text-primary-700 cursor-pointer';

export default function BodyEditor({
  id,
  label,
  value,
  onChange,
  rows = 16,
  photoCount = 0,
  placeholder,
  lang = 'fr',
  allowPhotos = true,
}: Props) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [preview, setPreview] = useState(false);
  const [photoPicker, setPhotoPicker] = useState(false);

  const focusRange = (from: number, to: number) => {
    requestAnimationFrame(() => {
      const el = textareaRef.current;
      if (!el) return;
      el.focus();
      el.setSelectionRange(from, to);
    });
  };

  const surround = (before: string, after: string, fallback: string) => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart ?? value.length;
    const end = el.selectionEnd ?? start;
    const selected = value.slice(start, end) || fallback;
    const next = `${value.slice(0, start)}${before}${selected}${after}${value.slice(end)}`;
    onChange(next);
    focusRange(start + before.length, start + before.length + selected.length);
  };

  const togglePrefix = (prefix: string) => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart ?? 0;
    const end = el.selectionEnd ?? start;
    const lineStart = value.lastIndexOf('\n', Math.max(0, start - 1)) + 1;
    const foundEnd = value.indexOf('\n', end);
    const lineEnd = foundEnd === -1 ? value.length : foundEnd;
    const selected = value.slice(lineStart, lineEnd);
    const next = selected
      .split('\n')
      .map((line) => (line.startsWith(prefix) ? line.slice(prefix.length) : `${prefix}${line}`))
      .join('\n');
    onChange(`${value.slice(0, lineStart)}${next}${value.slice(lineEnd)}`);
    focusRange(lineStart + next.length, lineStart + next.length);
  };

  const insertPhoto = (index: number) => {
    const el = textareaRef.current;
    const caret = el?.selectionStart ?? value.length;
    const before = value.slice(0, caret);
    const after = value.slice(caret);
    const lead = before.trim() ? '\n\n' : '';
    const trail = after.trim() ? '\n\n' : '';
    const marker = `${lead}[[photo:${index}]]${trail}`;
    onChange(`${before}${marker}${after}`);
    setPhotoPicker(false);
    focusRange(caret + marker.length, caret + marker.length);
  };

  return (
    <div className="min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label htmlFor={id} className="block font-label text-[10px] font-extrabold uppercase tracking-[0.16em] text-foreground-600">
          {label}
        </label>
        <button
          type="button"
          onClick={() => setPreview((current) => !current)}
          className="inline-flex items-center gap-1.5 whitespace-nowrap font-label text-[10px] font-extrabold uppercase tracking-[0.14em] text-foreground-600 hover:text-primary-700 cursor-pointer"
        >
          <span className="flex h-3.5 w-3.5 items-center justify-center">
            <i className={preview ? 'ri-edit-line' : 'ri-eye-line'} />
          </span>
          {preview ? 'Revenir à la rédaction' : 'Aperçu'}
        </button>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-1.5 border border-foreground-950/20 border-b-0 bg-background-100 px-2 py-1.5">
        <button type="button" onClick={() => surround('**', '**', 'texte en gras')} className={toolButton} aria-label="Mettre en gras">
          <i className="ri-bold" /> Gras
        </button>
        <button type="button" onClick={() => surround('*', '*', 'texte en italique')} className={toolButton} aria-label="Mettre en italique">
          <i className="ri-italic" /> Italique
        </button>
        <button type="button" onClick={() => togglePrefix('## ')} className={toolButton} aria-label="Ajouter un intertitre">
          <i className="ri-heading" /> Intertitre
        </button>
        <button type="button" onClick={() => togglePrefix('> ')} className={toolButton} aria-label="Ajouter une citation">
          <i className="ri-double-quotes-l" /> Citation
        </button>
        <button type="button" onClick={() => togglePrefix('- ')} className={toolButton} aria-label="Ajouter une liste">
          <i className="ri-list-unordered" /> Liste
        </button>
        <button
          type="button"
          onClick={() => surround('[', '](https://)', 'texte du lien')}
          className={toolButton}
          aria-label="Ajouter un lien"
        >
          <i className="ri-link" /> Lien
        </button>
        {allowPhotos && <div className="relative">
          <button
            type="button"
            onClick={() => setPhotoPicker((current) => !current)}
            className={toolButton}
            aria-label="Insérer une photo du reportage"
          >
            <i className="ri-image-add-line" /> Photo
          </button>
          {photoPicker && (
            <div className="absolute left-0 top-9 z-20 w-56 border border-foreground-950/20 bg-background-50 p-2 shadow-lg">
              {photoCount === 0 ? (
                <p className="px-1 py-1.5 text-xs leading-relaxed text-foreground-600">
                  Ajoutez d’abord des photos dans la galerie, plus bas dans le formulaire.
                </p>
              ) : (
                <>
                  <p className="px-1 pb-1.5 font-label text-[9px] font-extrabold uppercase tracking-[0.14em] text-foreground-500">
                    Insérer la photo n°
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {Array.from({ length: photoCount }, (_, slot) => slot + 1).map((number) => (
                      <button
                        key={number}
                        type="button"
                        onClick={() => insertPhoto(number)}
                        className="flex h-7 w-7 items-center justify-center border border-foreground-950/15 font-label text-[11px] font-bold text-foreground-700 hover:border-primary-600 hover:text-primary-700 cursor-pointer"
                      >
                        {number}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}
        </div>}
      </div>

      {preview ? (
        <div className="box-border min-h-[240px] w-full border border-foreground-950/20 bg-background-50 px-4 py-4 text-sm">
          {value.trim() ? (
            <ArticleBody blocks={value.split(/\n\s*\n/)} lang={lang} dropCap={allowPhotos} />
          ) : (
            <p className="text-xs text-foreground-500">Rien à prévisualiser pour le moment.</p>
          )}
        </div>
      ) : (
        <textarea
          id={id}
          name={id}
          ref={textareaRef}
          rows={rows}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          className="box-border block w-full resize-y border border-foreground-950/20 bg-background-50 px-3 py-2.5 text-sm leading-[1.8] text-foreground-900 placeholder:text-foreground-400 focus:border-primary-600 focus:outline-none"
        />
      )}

      <p className="mt-1.5 text-xs leading-relaxed text-foreground-500">
        Sélectionnez un mot puis cliquez sur <strong className="font-bold">Gras</strong>,{' '}
        <strong className="font-bold">Italique</strong> ou <strong className="font-bold">Lien</strong>.
        Les boutons <strong className="font-bold">Intertitre</strong>,{' '}
        <strong className="font-bold">Citation</strong> et <strong className="font-bold">Liste</strong>{' '}
        s’appliquent à la ligne où se trouve le curseur. Séparez les paragraphes par une ligne vide.
      </p>
    </div>
  );
}