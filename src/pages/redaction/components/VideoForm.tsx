import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import type { EditorProfile } from '@/hooks/useEditorSession';
import {
  extractYoutubeId,
  fetchVideoById,
  fetchYoutubeVideoInfo,
  handleThumbnailError,
  saveVideo,
  toDateInputValue,
  youtubeThumbnail,
  type VideoStatus,
} from '@/lib/videos';

interface Props {
  videoId?: string;
  profile: EditorProfile | null;
  onSaved: () => void;
  onCancel: () => void;
}

const inputClass =
  'box-border mt-2 w-full border border-foreground-950/20 bg-background-50 px-3 py-2.5 text-sm text-foreground-900 placeholder:text-foreground-400 focus:border-primary-600 focus:outline-none';
const labelClass =
  'block font-label text-[10px] font-extrabold uppercase tracking-[0.16em] text-foreground-600';

export default function VideoForm({ videoId, profile, onSaved, onCancel }: Props) {
  const [link, setLink] = useState('');
  const [title, setTitle] = useState('');
  const [titleEn, setTitleEn] = useState('');
  const [description, setDescription] = useState('');
  const [descriptionEn, setDescriptionEn] = useState('');
  const [publishedDate, setPublishedDate] = useState('');
  const [status, setStatus] = useState<VideoStatus>('draft');
  const [loading, setLoading] = useState(Boolean(videoId));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [fetching, setFetching] = useState(false);
  const [autoNotice, setAutoNotice] = useState('');
  const [autoFailed, setAutoFailed] = useState(false);

  const errorRef = useRef<HTMLParagraphElement | null>(null);
  const autoFilled = useRef({ title: '', date: '', description: '' });
  const lastLookup = useRef('');

  useEffect(() => {
    if (!videoId) return;
    let active = true;
    setLoading(true);

    const load = async () => {
      try {
        const row = await fetchVideoById(videoId);
        if (!active || !row) return;
        setLink(row.youtube_url || `https://www.youtube.com/watch?v=${row.youtube_id}`);
        setTitle(row.title_fr);
        setTitleEn(row.title_en ?? '');
        setDescription(row.description_fr);
        setDescriptionEn(row.description_en ?? '');
        setPublishedDate(toDateInputValue(row.published_at));
        setStatus(row.status);
      } catch (caught) {
        if (active) setError(caught instanceof Error ? caught.message : 'Vidéo introuvable.');
      } finally {
        if (active) setLoading(false);
      }
    };

    void load();
    return () => {
      active = false;
    };
  }, [videoId]);

  const detectedId = extractYoutubeId(link);

  useEffect(() => {
    if (!detectedId) {
      lastLookup.current = '';
      setAutoNotice('');
      return;
    }
    if (lastLookup.current === detectedId) return;

    let active = true;
    const timer = window.setTimeout(() => {
      lastLookup.current = detectedId;
      setFetching(true);
      setAutoNotice('');
      setAutoFailed(false);

      void fetchYoutubeVideoInfo(detectedId)
        .then((info) => {
          if (!active) return;
          const previous = { ...autoFilled.current };
          const nextDate = info.publishedAt ? toDateInputValue(info.publishedAt) : '';

          setTitle((current) =>
            !current.trim() || current === previous.title ? info.title : current,
          );
          autoFilled.current.title = info.title;

          if (nextDate) {
            setPublishedDate((current) =>
              !current || current === previous.date ? nextDate : current,
            );
            autoFilled.current.date = nextDate;
          }

          const nextDescription = (info.description || '').slice(0, 2000).trim();
          if (nextDescription) {
            setDescription((current) =>
              !current.trim() || current === previous.description ? nextDescription : current,
            );
            autoFilled.current.description = nextDescription;
          }

          setAutoNotice(
            nextDate
              ? 'Titre, date et description récupérés depuis YouTube. Vous pouvez les modifier.'
              : 'Titre et description récupérés depuis YouTube. La date n’a pas pu être lue : saisissez-la.',
          );
        })
        .catch((caught) => {
          if (!active) return;
          setAutoFailed(true);
          setAutoNotice(
            caught instanceof Error
              ? caught.message
              : 'Informations YouTube indisponibles pour ce lien.',
          );
        })
        .finally(() => {
          if (active) setFetching(false);
        });
    }, 700);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [detectedId]);

  const persist = async (nextStatus: VideoStatus) => {
    setError('');
    setNotice('');

    const youtubeId = extractYoutubeId(link);
    if (!youtubeId) {
      setError('Le lien YouTube est obligatoire (ex. https://youtu.be/xxxxxxxxxxx).');
      return;
    }
    if (!title.trim()) {
      setError('Le titre est obligatoire.');
      return;
    }
    if (!publishedDate) {
      setError('La date de mise en ligne est obligatoire.');
      return;
    }

    setSaving(true);
    try {
      await saveVideo(
        {
          youtube_id: youtubeId,
          youtube_url: `https://www.youtube.com/watch?v=${youtubeId}`,
          title_fr: title,
          title_en: titleEn,
          description_fr: description,
          description_en: descriptionEn,
          status: nextStatus,
          published_at: `${publishedDate}T12:00:00`,
        },
        videoId,
        profile?.user_id,
      );
      setNotice(nextStatus === 'published' ? 'Vidéo publiée, elle est en ligne.' : 'Brouillon enregistré.');
      onSaved();
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : 'Enregistrement impossible.';
      setError(
        message.includes('videos_youtube_id_key') || message.includes('duplicate key')
          ? 'Cette vidéo YouTube est déjà ajoutée dans la rédaction.'
          : message,
      );
      errorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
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
        Ouverture de la vidéo…
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="mt-6">
      <div className="flex flex-col gap-3 border-b border-foreground-950/10 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-heading text-2xl font-extrabold tracking-tight">
            {videoId ? 'Modifier la vidéo' : 'Nouvelle vidéo'}
          </h2>
          <p className="mt-1 max-w-xl text-sm leading-relaxed text-foreground-600">
            Collez le lien YouTube : le titre, la date de publication et la description sont
            récupérés automatiquement. Vous pouvez tout corriger ensuite.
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
        <p
          ref={errorRef}
          role="alert"
          className="mt-5 border-l-2 border-accent-600 bg-accent-50 px-3 py-2 text-sm text-accent-800"
        >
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
            <label htmlFor="youtube_link" className={labelClass}>
              Lien YouTube *
            </label>
            <input
              id="youtube_link"
              name="youtube_link"
              type="url"
              value={link}
              onChange={(event) => setLink(event.target.value)}
              placeholder="https://www.youtube.com/watch?v=..."
              className={inputClass}
            />
            <p className="mt-1.5 text-xs leading-relaxed text-foreground-500">
              Formats acceptés : youtube.com/watch, youtu.be, /shorts, /live. Dès qu’un lien valide
              est reconnu, YouTube nous donne le titre, la date et la description.
            </p>
            {(fetching || autoNotice) && (
              <p
                role="status"
                className={`mt-2 flex items-start gap-2 text-xs leading-relaxed ${
                  fetching
                    ? 'text-foreground-500'
                    : autoFailed
                      ? 'text-accent-800'
                      : 'text-primary-800'
                }`}
              >
                <span className="mt-0.5 flex h-3.5 w-3.5 shrink-0 items-center justify-center">
                  <i
                    className={
                      fetching
                        ? 'ri-loader-4-line animate-spin'
                        : autoFailed
                          ? 'ri-information-line'
                          : 'ri-check-line'
                    }
                  />
                </span>
                <span>{fetching ? 'Lecture des informations YouTube…' : autoNotice}</span>
              </p>
            )}
          </div>

          <div className="min-w-0">
            <label htmlFor="video_title" className={labelClass}>
              Titre *
            </label>
            <input
              id="video_title"
              name="video_title"
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Le titre affiché sur le site"
              className={`${inputClass} font-heading text-base font-bold`}
            />
          </div>

          <div className="min-w-0">
            <label htmlFor="video_date" className={labelClass}>
              Date de mise en ligne *
            </label>
            <input
              id="video_date"
              name="video_date"
              type="date"
              value={publishedDate}
              onChange={(event) => setPublishedDate(event.target.value)}
              className={`${inputClass} max-w-[220px]`}
            />
            <p className="mt-1.5 text-xs text-foreground-500">
              Elle sert au classement de la page Vidéos, de la plus récente à la plus ancienne.
            </p>
          </div>

          <div className="min-w-0">
            <label htmlFor="video_description" className={labelClass}>
              Description
            </label>
            <textarea
              id="video_description"
              name="video_description"
              rows={6}
              maxLength={2000}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Quelques lignes pour présenter la vidéo."
              className={`${inputClass} resize-y leading-relaxed`}
            />
            <p className="mt-1 text-xs text-foreground-500">{description.length}/2000 caractères</p>
            <p className="mt-1 text-xs leading-relaxed text-foreground-500">
              La description YouTube est pré-remplie : retouchez-la librement pour l’adapter au site.
            </p>
          </div>
        </div>

        <aside className="space-y-5">
          <div className="min-w-0">
            <span className={labelClass}>Aperçu de la miniature</span>
            <div className="mt-2 aspect-video w-full overflow-hidden bg-background-100">
              {detectedId ? (
                <img
                  src={youtubeThumbnail(detectedId)}
                  alt="Miniature de la vidéo YouTube"
                  title="Miniature de la vidéo YouTube"
                  onError={handleThumbnailError}
                  className="h-full w-full object-cover object-top"
                />
              ) : (
                <span className="flex h-full w-full items-center justify-center text-2xl text-foreground-300">
                  <i className="ri-youtube-line" />
                </span>
              )}
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-foreground-500">
              La miniature officielle YouTube est utilisée automatiquement.
            </p>
          </div>

          <div className="border border-foreground-950/15 bg-background-100 px-4 py-3">
            <span className={labelClass}>Statut</span>
            <p className="mt-1.5 font-heading text-sm font-bold text-foreground-900">
              {status === 'published' ? 'Publié' : 'Brouillon'}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-foreground-600">
              {status === 'published'
                ? 'Visible par tous les lecteurs sur la page Vidéos.'
                : 'Visible uniquement par la rédaction.'}
            </p>
          </div>

          <details className="border border-foreground-950/15 px-4 py-3">
            <summary className="cursor-pointer font-label text-[10px] font-extrabold uppercase tracking-[0.16em] text-foreground-600">
              Version anglaise (facultatif)
            </summary>
            <div className="mt-3 space-y-3">
              <div className="min-w-0">
                <label htmlFor="video_title_en" className={labelClass}>
                  Title (English)
                </label>
                <input
                  id="video_title_en"
                  name="video_title_en"
                  type="text"
                  value={titleEn}
                  onChange={(event) => setTitleEn(event.target.value)}
                  className={inputClass}
                />
              </div>
              <div className="min-w-0">
                <label htmlFor="video_description_en" className={labelClass}>
                  Description (English)
                </label>
                <textarea
                  id="video_description_en"
                  name="video_description_en"
                  rows={4}
                  maxLength={2000}
                  value={descriptionEn}
                  onChange={(event) => setDescriptionEn(event.target.value)}
                  className={`${inputClass} resize-y leading-relaxed`}
                />
              </div>
            </div>
          </details>
        </aside>
      </div>
    </form>
  );
}