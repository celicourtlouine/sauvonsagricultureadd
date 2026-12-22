import { useEffect, useMemo, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import {
  ARTICLE_SECTIONS,
  articleImageUrl,
  estimateReadTime,
  fetchArticleById,
  saveArticle,
  sectionLabelFr,
  slugify,
  uploadArticleCover,
  type ArticleDraft,
  type ArticleSection,
  type ArticleStatus,
} from '@/lib/articles';
import type { EditorProfile } from '@/hooks/useEditorSession';
import GalleryEditor from '@/pages/redaction/components/GalleryEditor';
import BodyEditor from '@/pages/redaction/components/BodyEditor';

interface Props {
  articleId?: string;
  initialSection?: ArticleSection;
  mode: 'articles' | 'reportages';
  profile: EditorProfile | null;
  onSaved: () => void;
  onCancel: () => void;
}

const emptyDraft = (author: string, section: ArticleSection = 'actualites'): ArticleDraft => ({
  slug: '',
  section,
  title_fr: '',
  title_en: '',
  excerpt_fr: '',
  excerpt_en: '',
  body_fr: '',
  body_en: '',
  author,
  image_path: null,
  image_url: '',
  read_time: '5 min',
  status: 'draft',
  gallery: [],
});

const inputClass =
  'box-border mt-2 w-full border border-foreground-950/20 bg-background-50 px-3 py-2.5 text-sm text-foreground-900 placeholder:text-foreground-400 focus:border-primary-600 focus:outline-none';
const labelClass =
  'block font-label text-[10px] font-extrabold uppercase tracking-[0.16em] text-foreground-600';

export default function ArticleForm({ articleId, initialSection, mode, profile, onSaved, onCancel }: Props) {
  const [draft, setDraft] = useState<ArticleDraft>(
    emptyDraft(profile?.full_name ?? '', initialSection),
  );
  const [originalSection, setOriginalSection] = useState<ArticleSection | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState('');
  const [loading, setLoading] = useState(Boolean(articleId));
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (!articleId) return;
    let active = true;
    setLoading(true);
    setLoadError('');

    const load = async () => {
      try {
        const row = await fetchArticleById(articleId);
        if (!active) return;
        if (!row) throw new Error('Cet article est introuvable ou a été supprimé. Revenez à la liste pour créer un nouvel article.');
        setOriginalSection(row.section);
        setDraft({
          slug: row.slug,
          section: row.section,
          title_fr: row.title_fr,
          title_en: row.title_en ?? '',
          excerpt_fr: row.excerpt_fr,
          excerpt_en: row.excerpt_en ?? '',
          body_fr: row.body_fr,
          body_en: row.body_en ?? '',
          author: row.author,
          image_path: row.image_path,
          image_url: row.image_url ?? '',
          read_time: row.read_time,
          status: row.status,
          gallery: Array.isArray(row.gallery) ? row.gallery : [],
        });
        const url = await articleImageUrl(row);
        if (active && url) setPreview(url);
      } catch (caught) {
        if (active) setLoadError(caught instanceof Error ? caught.message : 'Impossible de charger l’article.');
      } finally {
        if (active) setLoading(false);
      }
    };

    void load();
    return () => {
      active = false;
    };
  }, [articleId]);

  const paragraphs = useMemo(
    () => draft.body_fr.split(/\n\s*\n/).map((item) => item.trim()).filter(Boolean).length,
    [draft.body_fr],
  );
  const isReportage = draft.section === 'reportages' || (!articleId && mode === 'reportages');
  const articleSectionOptions = ARTICLE_SECTIONS.filter(
    (item) => item.key !== 'reportages' && item.key !== 'chroniques',
  );
  const legacySection = originalSection && originalSection !== 'reportages'
    && !articleSectionOptions.some((item) => item.key === originalSection)
    ? originalSection
    : null;

  function update<K extends keyof ArticleDraft>(key: K, value: ArticleDraft[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
    setNotice('');
  }

  const onFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const selected = event.target.files?.[0] ?? null;
    setFile(selected);
    if (selected) setPreview(URL.createObjectURL(selected));
  };

  const persist = async (status: ArticleStatus) => {
    setError('');
    setNotice('');

    if (!draft.title_fr.trim()) return setError('Le titre est obligatoire.');
    if (!draft.author.trim()) return setError('Indiquez la signature de l’article.');
    if (!draft.body_fr.trim()) return setError('Le corps de l’article est vide.');
    if (!draft.excerpt_fr.trim()) return setError('Le chapô (résumé) est obligatoire.');

    setSaving(true);
    try {
      let imagePath = draft.image_path;
      let imageUrl = draft.image_url;
      if (file) {
        imagePath = await uploadArticleCover(file);
        imageUrl = '';
      }

      const baseSlug = articleId ? draft.slug : slugify(draft.title_fr);
      let attempt = 0;
      let saved = false;

      while (!saved && attempt < 4) {
        const slug = attempt === 0 ? baseSlug : `${baseSlug}-${attempt + 1}`;
        try {
          await saveArticle(
            {
              ...draft,
              slug,
              status,
              image_path: imagePath,
              image_url: imageUrl,
              read_time: estimateReadTime(draft.body_fr),
              gallery: draft.gallery,
            },
            articleId,
            profile?.user_id,
          );
          saved = true;
        } catch (caught) {
          const message = caught instanceof Error ? caught.message : '';
          if (!articleId && (message === 'ARTICLE_SLUG_EXISTS' || message.includes('duplicate key') || message.includes('articles_slug_key'))) {
            attempt += 1;
          } else {
            throw caught;
          }
        }
      }

      if (!saved) throw new Error('Ce titre est déjà utilisé. Modifiez légèrement le titre.');
      setNotice(status === 'published' ? 'Article publié, il est en ligne.' : 'Brouillon enregistré.');
      onSaved();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Enregistrement impossible.');
    } finally {
      setSaving(false);
    }
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void persist('draft');
  };

  if (loading) {
    return (
      <div className="flex items-center gap-3 py-16 text-sm text-foreground-600">
        <span className="flex h-4 w-4 animate-spin items-center justify-center">
          <i className="ri-loader-4-line" />
        </span>
        Ouverture de l’article…
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="mt-6">
        <p role="alert" className="border-l-2 border-accent-600 bg-accent-50 px-3 py-2 text-sm text-accent-800">
          {loadError}
        </p>
        <button type="button" onClick={onCancel} className="mt-4 border border-foreground-950/20 px-4 py-2.5 font-label text-[11px] font-extrabold uppercase tracking-[0.14em] text-foreground-700 hover:border-foreground-950/40">
          Retour à la liste
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="mt-6">
      <div className="flex flex-col gap-3 border-b border-foreground-950/10 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-heading text-2xl font-extrabold tracking-tight">
            {articleId
              ? isReportage
                ? 'Modifier le reportage'
                : 'Modifier l’article'
              : isReportage
                ? 'Nouveau photo-reportage'
                : 'Nouvel article'}
          </h2>
          <p className="mt-1 text-sm text-foreground-600">
            {isReportage
              ? 'Racontez la série en quelques paragraphes, puis ajoutez vos photos avec leurs légendes.'
              : 'Mettez en forme le texte (gras, citations, intertitres) et ajoutez autant de photos que nécessaire.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="whitespace-nowrap border border-foreground-950/20 px-4 py-2.5 font-label text-[11px] font-extrabold uppercase tracking-[0.14em] text-foreground-700 transition-colors hover:border-foreground-950/40 cursor-pointer"
          >
            Retour
          </button>
          <button
            type="submit"
            disabled={saving}
            className="whitespace-nowrap border border-foreground-950/25 px-4 py-2.5 font-label text-[11px] font-extrabold uppercase tracking-[0.14em] text-foreground-800 transition-colors hover:border-primary-600 hover:text-primary-700 disabled:opacity-60 cursor-pointer"
          >
            Enregistrer le brouillon
          </button>
          <button
            type="button"
            onClick={() => void persist('published')}
            disabled={saving}
            className="inline-flex items-center gap-2 whitespace-nowrap bg-primary-800 px-4 py-2.5 font-label text-[11px] font-extrabold uppercase tracking-[0.14em] text-background-50 transition-colors hover:bg-primary-900 disabled:opacity-60 cursor-pointer"
          >
            <span className="flex h-4 w-4 items-center justify-center">
              <i className="ri-upload-cloud-2-line" />
            </span>
            Publier
          </button>
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-5 border-l-2 border-accent-600 bg-accent-50 px-3 py-2 text-sm text-accent-800">
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className="mt-5 border-l-2 border-primary-600 bg-primary-50 px-3 py-2 text-sm text-primary-800">
          {notice}
        </p>
      )}

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-[1fr_320px]">
        <div className="space-y-5">
          <div className="min-w-0">
            <label htmlFor="title_fr" className={labelClass}>
              Titre (français) *
            </label>
            <input
              id="title_fr"
              name="title_fr"
              type="text"
              value={draft.title_fr}
              onChange={(event) => update('title_fr', event.target.value)}
              placeholder="Le prix du sac de maïs moulu recule de 8 %"
              className={`${inputClass} font-heading text-base font-bold`}
            />
          </div>

          <div className="min-w-0">
            <label htmlFor="excerpt_fr" className={labelClass}>
              Chapô (français) *
            </label>
            <textarea
              id="excerpt_fr"
              name="excerpt_fr"
              rows={3}
              maxLength={500}
              value={draft.excerpt_fr}
              onChange={(event) => update('excerpt_fr', event.target.value)}
              placeholder="Résumé de deux ou trois phrases qui introduit l’article."
              className={`${inputClass} resize-y leading-relaxed`}
            />
            <p className="mt-1 text-xs text-foreground-500">{draft.excerpt_fr.length}/500 caractères</p>
          </div>

          <BodyEditor
            id="body_fr"
            label="Corps du texte (français) *"
            value={draft.body_fr}
            onChange={(value) => update('body_fr', value)}
            rows={16}
            photoCount={draft.gallery.length}
            lang="fr"
            placeholder="Premier paragraphe…&#10;&#10;Deuxième paragraphe…"
          />
          <p className="-mt-2 text-xs text-foreground-500">
            {paragraphs} bloc{paragraphs > 1 ? 's' : ''} · lecture estimée{' '}
            {estimateReadTime(draft.body_fr)}
          </p>

          <GalleryEditor
            items={draft.gallery}
            onChange={(items) => update('gallery', items)}
            isReportage={isReportage}
          />

          <details className="border border-foreground-950/15 px-4 py-3">
            <summary className="cursor-pointer font-label text-[10px] font-extrabold uppercase tracking-[0.16em] text-foreground-600">
              Version anglaise (facultatif)
            </summary>
            <div className="mt-4 space-y-4">
              <div className="min-w-0">
                <label htmlFor="title_en" className={labelClass}>
                  Title (English)
                </label>
                <input
                  id="title_en"
                  name="title_en"
                  type="text"
                  value={draft.title_en}
                  onChange={(event) => update('title_en', event.target.value)}
                  className={inputClass}
                />
              </div>
              <div className="min-w-0">
                <label htmlFor="excerpt_en" className={labelClass}>
                  Standfirst (English)
                </label>
                <textarea
                  id="excerpt_en"
                  name="excerpt_en"
                  rows={3}
                  maxLength={500}
                  value={draft.excerpt_en}
                  onChange={(event) => update('excerpt_en', event.target.value)}
                  className={`${inputClass} resize-y leading-relaxed`}
                />
              </div>
              <BodyEditor
                id="body_en"
                label="Body (English)"
                value={draft.body_en}
                onChange={(value) => update('body_en', value)}
                rows={8}
                photoCount={draft.gallery.length}
                lang="en"
              />
              <p className="text-xs text-foreground-500">
                Laissez vide pour afficher la version française aux lecteurs anglophones.
              </p>
            </div>
          </details>
        </div>

        <aside className="space-y-5">
          <div className="min-w-0">
            {isReportage
              ? <span className={labelClass}>Rubrique *</span>
              : <label htmlFor="section" className={labelClass}>Rubrique *</label>}
            {isReportage ? (
              <div className="mt-2 flex items-center gap-2 border border-foreground-950/15 bg-background-100 px-3 py-2.5">
                <span className="flex h-5 w-5 items-center justify-center text-accent-700">
                  <i className="ri-camera-3-line" />
                </span>
                <span className="font-heading text-sm font-bold text-foreground-900">Reportages</span>
              </div>
            ) : (
              <select
                id="section"
                name="section"
                value={draft.section}
                onChange={(event) => update('section', event.target.value as ArticleSection)}
                className={`${inputClass} cursor-pointer`}
              >
                {articleSectionOptions.map((section) => (
                  <option key={section.key} value={section.key}>
                    {section.label}
                  </option>
                ))}
                {legacySection && (
                  <option value={legacySection}>{sectionLabelFr(legacySection)} (ancienne rubrique)</option>
                )}
              </select>
            )}
            <p className="mt-1.5 text-xs leading-relaxed text-foreground-500">
              {isReportage
                ? 'Un photo-reportage reste dans sa rubrique et n’apparaît jamais comme article.'
                : 'Les photo-reportages se créent depuis l’espace Reportages.'}
            </p>
          </div>

          <div className="min-w-0">
            <label htmlFor="author" className={labelClass}>
              Signature *
            </label>
            <input
              id="author"
              name="author"
              type="text"
              value={draft.author}
              onChange={(event) => update('author', event.target.value)}
              placeholder="Nadège Pierre-Louis"
              className={inputClass}
            />
          </div>

          <div className="min-w-0">
            <span className={labelClass}>Photo de couverture</span>
            <div className="mt-2 aspect-[16/10] w-full overflow-hidden bg-background-100">
              {preview ? (
                <img
                  src={preview}
                  alt="Aperçu de la photo de couverture"
                  title="Aperçu de la photo de couverture"
                  className="h-full w-full object-cover object-top"
                />
              ) : (
                <span className="flex h-full w-full items-center justify-center text-2xl text-foreground-300">
                  <i className="ri-image-add-line" />
                </span>
              )}
            </div>
            <label
              htmlFor="cover"
              className="mt-2 flex w-full cursor-pointer items-center justify-center gap-2 border border-foreground-950/20 px-3 py-2.5 font-label text-[10px] font-extrabold uppercase tracking-[0.14em] text-foreground-700 transition-colors hover:border-primary-600 hover:text-primary-700"
            >
              <span className="flex h-4 w-4 items-center justify-center">
                <i className="ri-upload-2-line" />
              </span>
              Choisir une photo
            </label>
            <input
              id="cover"
              name="cover"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={onFileChange}
              className="sr-only"
            />
            <p className="mt-1.5 text-xs text-foreground-500">JPG, PNG ou WEBP, 3 Mo maximum.</p>
          </div>

          <div className="border border-foreground-950/15 bg-background-100 px-4 py-3">
            <span className={labelClass}>Statut</span>
            <p className="mt-1.5 font-heading text-sm font-bold text-foreground-900">
              {draft.status === 'published' ? 'Publié' : 'Brouillon'}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-foreground-600">
              {draft.status === 'published'
                ? 'Visible par tous les lecteurs du site.'
                : 'Visible uniquement par la rédaction.'}
            </p>
          </div>
        </aside>
      </div>
    </form>
  );
}