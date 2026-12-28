import { useRef, useState } from 'react';
import type { ChangeEvent, DragEvent } from 'react';
import { uploadAboutImage, type AboutImageSection } from '@/lib/about';

export const aboutInputClass =
  'box-border mt-1.5 w-full border border-foreground-950/20 bg-background-50 px-2.5 py-2 text-sm text-foreground-900 placeholder:text-foreground-400 focus:border-primary-600 focus:outline-none';
export const aboutLabelClass =
  'block font-label text-[10px] font-extrabold uppercase tracking-[0.16em] text-foreground-600';

interface InputProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  multiline?: boolean;
  rows?: number;
  maxLength?: number;
  hint?: string;
}

export function AboutInput({
  id,
  label,
  value,
  onChange,
  placeholder,
  multiline = false,
  rows = 4,
  maxLength,
  hint,
}: InputProps) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className={aboutLabelClass}>
        {label}
      </label>
      {multiline ? (
        <textarea
          id={id}
          name={id}
          rows={rows}
          maxLength={maxLength}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          className={`${aboutInputClass} resize-y leading-relaxed`}
        />
      ) : (
        <input
          id={id}
          name={id}
          type="text"
          maxLength={maxLength}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          className={aboutInputClass}
        />
      )}
      {(hint || maxLength) && (
        <p className="mt-1 flex items-center justify-between gap-2 text-[11px] text-foreground-500">
          <span>{hint}</span>
          {maxLength ? (
            <span>
              {value.length}/{maxLength}
            </span>
          ) : null}
        </p>
      )}
    </div>
  );
}

const MAX_SIZE = 5 * 1024 * 1024;

interface ImageProps {
  id: string;
  label: string;
  folder: 'header' | 'team' | 'donate' | AboutImageSection;
  imagePath: string | null;
  imageUrl: string;
  preview: string;
  onChange: (next: { image_path: string | null; image_url: string; preview: string }) => void;
  onRemove?: () => Promise<void>;
  disabled?: boolean;
  hint?: string;
  square?: boolean;
}

export function AboutImageField({
  id,
  label,
  folder,
  imagePath,
  imageUrl,
  preview,
  onChange,
  onRemove,
  disabled = false,
  hint,
  square = false,
}: ImageProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [dragging, setDragging] = useState(false);

  const handleFile = async (file: File) => {
    setError('');
    if (!file.type.startsWith('image/')) {
      setError('Seules les images sont acceptées.');
      return;
    }
    if (file.size > MAX_SIZE) {
      setError('Cette image dépasse 5 Mo.');
      return;
    }

    setUploading(true);
    try {
      const path = await uploadAboutImage(file, folder);
      const localPreview = URL.createObjectURL(file);
      onChange({ image_path: path, image_url: '', preview: localPreview });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Téléversement impossible.');
    } finally {
      setUploading(false);
    }
  };

  const onFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    await handleFile(file);
  };

  const onDrop = (event: DragEvent<HTMLButtonElement>) => {
    event.preventDefault();
    setDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) void handleFile(file);
  };

  const remove = async () => {
    setError('');
    setUploading(true);
    try {
      if (onRemove) await onRemove();
      onChange({ image_path: null, image_url: '', preview: '' });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Impossible de retirer la photo.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="min-w-0">
      <span className={aboutLabelClass}>{label}</span>
      <div
        className={`mt-1.5 w-full overflow-hidden border-2 border-dashed bg-background-100 transition-colors ${
          dragging ? 'border-primary-600' : 'border-transparent'
        } ${square ? 'aspect-square rounded-full' : 'aspect-[16/10]'}`}
      >
        {preview ? (
          <img
            src={preview}
            alt={`Aperçu — ${label}`}
            title={`Aperçu — ${label}`}
            className={`h-full w-full ${square ? 'object-contain object-center' : 'object-cover object-top'}`}
          />
        ) : (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            onDragOver={(event) => {
              event.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            disabled={uploading || disabled}
            className="flex h-full w-full cursor-pointer flex-col items-center justify-center gap-2 px-3 text-center text-foreground-400 transition-colors hover:text-primary-700"
          >
            <span className="flex h-8 w-8 items-center justify-center text-2xl">
              <i className={uploading ? 'ri-loader-4-line animate-spin' : 'ri-image-add-line'} />
            </span>
            <span className="font-label text-[10px] font-extrabold uppercase tracking-[0.14em]">
              {uploading ? 'Téléversement…' : 'Cliquez ou déposez une photo'}
            </span>
          </button>
        )}
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading || disabled}
          className="inline-flex items-center gap-1.5 whitespace-nowrap border border-foreground-950/20 px-3 py-2 font-label text-[10px] font-extrabold uppercase tracking-[0.14em] text-foreground-700 transition-colors hover:border-primary-600 hover:text-primary-700 disabled:opacity-60"
        >
          <span className="flex h-4 w-4 items-center justify-center">
            <i className={uploading ? 'ri-loader-4-line animate-spin' : 'ri-upload-2-line'} />
          </span>
          {uploading ? 'Téléversement…' : 'Choisir une image'}
        </button>
        {(imagePath || imageUrl || preview) && (
          <button
            type="button"
            onClick={() => void remove()}
            disabled={uploading || disabled}
            className="inline-flex items-center gap-1 whitespace-nowrap px-2 py-1 font-label text-[10px] font-extrabold uppercase tracking-[0.12em] text-accent-700 hover:text-accent-900 disabled:opacity-60"
          >
            <i className="ri-delete-bin-line" /> Retirer
          </button>
        )}
      </div>
      <input
        ref={inputRef}
        id={id}
        name={id}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        onChange={(event) => void onFile(event)}
        className="sr-only"
      />
      {!imagePath && (
        <input
          type="text"
          value={imageUrl}
          disabled={uploading || disabled}
          onChange={(event) =>
            onChange({ image_path: null, image_url: event.target.value, preview: event.target.value })
          }
          placeholder="…ou collez une adresse d’image (https://…)"
          className={aboutInputClass}
        />
      )}
      {error && (
        <p role="alert" className="mt-2 border-l-2 border-accent-600 bg-accent-50 px-2 py-1 text-[11px] text-accent-800">
          {error}
        </p>
      )}
      <p className="mt-1 text-[11px] text-foreground-500">
        {hint ?? 'JPG, PNG ou WEBP, 5 Mo maximum.'}
      </p>
    </div>
  );
}