import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { aboutImageUrl } from '@/lib/about';
import {
  emptyDonateSlide,
  fetchDonateSlideRows,
  saveDonateSlides,
  toDonateDraft,
  type DonateSlideDraft,
} from '@/lib/donate';
import {
  AboutImageField,
  AboutInput,
  aboutLabelClass,
} from '@/pages/redaction/components/about/AboutFields';

interface EditableSlide extends DonateSlideDraft {
  key: string;
}

const newKey = () => `n-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

export default function DonateEditor() {
  const [slides, setSlides] = useState<EditableSlide[]>([]);
  const [removed, setRemoved] = useState<string[]>([]);
  const [previews, setPreviews] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const rows = await fetchDonateSlideRows();
      const drafts: EditableSlide[] = rows.map((row) => ({ ...toDonateDraft(row), key: row.id }));
      setSlides(drafts);
      setRemoved([]);

      const entries = await Promise.all(
        drafts.map(
          async (draft) =>
            [
              draft.key,
              await aboutImageUrl({ image_path: draft.image_path, image_url: draft.image_url }),
            ] as const,
        ),
      );
      setPreviews(Object.fromEntries(entries));
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : 'Impossible de charger les photos du bandeau.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const updateSlide = (index: number, patch: Partial<DonateSlideDraft>) => {
    setSlides((current) =>
      current.map((slide, i) => (i === index ? { ...slide, ...patch } : slide)),
    );
    setNotice('');
  };

  const addSlide = () => {
    setSlides((current) => [
      ...current,
      { ...emptyDonateSlide(current.length + 1), key: newKey() },
    ]);
    setNotice('');
  };

  const removeSlide = (index: number) => {
    const target = slides[index];
    if (target?.id) setRemoved((current) => [...current, target.id as string]);
    setPreviews((current) => {
      const next = { ...current };
      delete next[target.key];
      return next;
    });
    setSlides((current) => current.filter((_, i) => i !== index));
    setNotice('');
  };

  const moveSlide = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= slides.length) return;
    setSlides((current) => {
      const next = [...current];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return next;
    });
    setNotice('');
  };

  const save = async () => {
    setError('');
    setNotice('');
    setSaving(true);
    try {
      const drafts: DonateSlideDraft[] = slides.map((slide) => ({
        id: slide.id,
        sort_order: slide.sort_order,
        caption_fr: slide.caption_fr,
        caption_en: slide.caption_en,
        image_path: slide.image_path,
        image_url: slide.image_url,
      }));
      await saveDonateSlides(drafts, removed);
      await load();
      setNotice('Photos enregistrées. Le bandeau « Soutenir la mission » est à jour.');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Enregistrement impossible.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center gap-3 py-16 text-sm text-foreground-600">
        <span className="flex h-4 w-4 animate-spin items-center justify-center">
          <i className="ri-loader-4-line" />
        </span>
        Ouverture des photos du bandeau…
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-col gap-3 border-b border-foreground-950/10 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-heading text-2xl font-extrabold tracking-tight">
            Photos « Soutenir la mission »
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-foreground-600">
            Les photos qui défilent en fond du bandeau d’appel aux dons, en bas de la page d’accueil.
            Elles apparaissent dans l’ordre de la liste, avec un fondu toutes les six secondes.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/#donate"
            className="inline-flex items-center gap-1.5 whitespace-nowrap border border-foreground-950/20 px-4 py-2.5 font-label text-[11px] font-extrabold uppercase tracking-[0.14em] text-foreground-700 transition-colors hover:border-foreground-950/40 cursor-pointer"
          >
            <span className="flex h-4 w-4 items-center justify-center">
              <i className="ri-external-link-line" />
            </span>
            Voir le bandeau
          </Link>
          <button
            type="button"
            onClick={() => void save()}
            disabled={saving}
            className="inline-flex items-center gap-2 whitespace-nowrap bg-primary-800 px-4 py-2.5 font-label text-[11px] font-extrabold uppercase tracking-[0.14em] text-background-50 transition-colors hover:bg-primary-900 disabled:opacity-60 cursor-pointer"
          >
            <span className="flex h-4 w-4 items-center justify-center">
              <i className={saving ? 'ri-loader-4-line animate-spin' : 'ri-save-3-line'} />
            </span>
            {saving ? 'Enregistrement…' : 'Enregistrer'}
          </button>
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className="mt-5 border-l-2 border-accent-600 bg-accent-50 px-3 py-2 text-sm text-accent-800"
        >
          {error}
        </p>
      )}
      {notice && (
        <p
          role="status"
          className="mt-5 border-l-2 border-primary-600 bg-primary-50 px-3 py-2 text-sm text-primary-800"
        >
          {notice}
        </p>
      )}

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-6">
          <section className="border border-foreground-950/15 bg-background-100 p-4 md:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="font-heading text-base font-extrabold tracking-tight">
                  Les photos du bandeau
                </h3>
                <p className="mt-1 max-w-xl text-xs leading-relaxed text-foreground-600">
                  Une photo par ligne. Le texte saisi sous la photo sert de description pour les
                  lecteurs d’écran et pour les moteurs de recherche.
                </p>
              </div>
              <button
                type="button"
                onClick={addSlide}
                className="inline-flex items-center gap-1.5 whitespace-nowrap border border-foreground-950/20 px-3 py-2 font-label text-[10px] font-extrabold uppercase tracking-[0.14em] text-foreground-700 transition-colors hover:border-primary-600 hover:text-primary-700 cursor-pointer"
              >
                <span className="flex h-4 w-4 items-center justify-center">
                  <i className="ri-add-line" />
                </span>
                Ajouter une photo
              </button>
            </div>

            {slides.length === 0 ? (
              <div className="mt-4 border border-dashed border-foreground-950/20 px-4 py-10 text-center">
                <span className="mx-auto flex h-10 w-10 items-center justify-center text-2xl text-foreground-400">
                  <i className="ri-image-add-line" />
                </span>
                <p className="mt-3 font-heading text-base font-bold">
                  Aucune photo personnalisée pour l’instant
                </p>
                <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-foreground-600">
                  Le bandeau continue d’afficher ses photos de démonstration. Ajoutez une première
                  photo pour les remplacer.
                </p>
              </div>
            ) : (
              <ul className="mt-4 space-y-3">
                {slides.map((slide, index) => (
                  <li
                    key={slide.key}
                    className="border border-foreground-950/15 bg-background-50 p-3 md:p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="flex h-6 min-w-6 items-center justify-center bg-foreground-950 px-1.5 font-label text-[10px] font-extrabold text-background-50">
                          {index + 1}
                        </span>
                        <span className="font-label text-[10px] font-extrabold uppercase tracking-[0.16em] text-foreground-500">
                          Photo du bandeau
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveSlide(index, -1)}
                          disabled={index === 0}
                          aria-label="Monter cette photo"
                          className="flex h-7 w-7 items-center justify-center border border-foreground-950/15 text-foreground-600 transition-colors hover:border-primary-600 hover:text-primary-700 disabled:cursor-not-allowed disabled:opacity-30 cursor-pointer"
                        >
                          <i className="ri-arrow-up-line" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveSlide(index, 1)}
                          disabled={index === slides.length - 1}
                          aria-label="Descendre cette photo"
                          className="flex h-7 w-7 items-center justify-center border border-foreground-950/15 text-foreground-600 transition-colors hover:border-primary-600 hover:text-primary-700 disabled:cursor-not-allowed disabled:opacity-30 cursor-pointer"
                        >
                          <i className="ri-arrow-down-line" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeSlide(index)}
                          className="inline-flex items-center gap-1 whitespace-nowrap px-2 py-1 font-label text-[10px] font-extrabold uppercase tracking-[0.12em] text-accent-700 transition-colors hover:text-accent-900 cursor-pointer"
                        >
                          <i className="ri-delete-bin-line" /> Retirer
                        </button>
                      </div>
                    </div>

                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-[1fr_230px]">
                      <div className="min-w-0 space-y-3">
                        <AboutInput
                          id={`donate-caption-${slide.key}`}
                          label="Description de la photo (français)"
                          value={slide.caption_fr}
                          onChange={(value) => updateSlide(index, { caption_fr: value })}
                          placeholder="Lever de soleil sur les mornes d’Haïti"
                          maxLength={140}
                        />
                        <AboutInput
                          id={`donate-caption-en-${slide.key}`}
                          label="Caption (English, facultatif)"
                          value={slide.caption_en}
                          onChange={(value) => updateSlide(index, { caption_en: value })}
                          placeholder="Sunrise over the hills of Haiti"
                          maxLength={140}
                        />
                      </div>

                      <AboutImageField
                        id={`donate-image-${slide.key}`}
                        label="Photo"
                        folder="donate"
                        imagePath={slide.image_path}
                        imageUrl={slide.image_url}
                        preview={previews[slide.key] ?? ''}
                        onChange={(next) => {
                          setPreviews((current) => ({ ...current, [slide.key]: next.preview }));
                          updateSlide(index, {
                            image_path: next.image_path,
                            image_url: next.image_url,
                          });
                        }}
                        hint="Photo horizontale, format paysage 16/9 idéalement. JPG, PNG ou WEBP, 5 Mo maximum."
                      />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <aside className="space-y-5">
          <div className="border border-foreground-950/15 bg-background-100 p-4">
            <span className={aboutLabelClass}>Comment ça marche</span>
            <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-foreground-700">
              <li className="flex gap-2">
                <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center text-accent-700">
                  <i className="ri-check-line" />
                </span>
                Chaque photo ajoutée ici apparaît dans le bandeau « Soutenir la mission ».
              </li>
              <li className="flex gap-2">
                <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center text-accent-700">
                  <i className="ri-check-line" />
                </span>
                Les flèches changent l’ordre du défilement ; « Retirer » supprime après enregistrement.
              </li>
              <li className="flex gap-2">
                <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center text-accent-700">
                  <i className="ri-check-line" />
                </span>
                Une ligne sans photo est ignorée : c’est le bouton « Enregistrer » qui applique tout.
              </li>
            </ul>
          </div>

          <div className="border border-foreground-950/15 bg-background-100 p-4">
            <span className={aboutLabelClass}>Conseil de cadrage</span>
            <p className="mt-2 text-xs leading-relaxed text-foreground-600">
              Le titre et le bouton sont posés au centre du bandeau. Choisissez de préférence des
              images calmes au milieu, avec le sujet sur les côtés, pour que le texte reste lisible
              sur les deux versions, mobile comme ordinateur.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}