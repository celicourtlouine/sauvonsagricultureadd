import { useState } from 'react';
import { formatVideoDate, handleThumbnailError, youtubeThumbnail, type DbVideo } from '@/lib/videos';

interface Props {
  videos: DbVideo[];
  loading: boolean;
  error: string;
  isChief: boolean;
  currentUserId: string;
  onNew: () => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onRefresh: () => void;
}

const formatUpdated = (iso: string): string => {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
};

export default function VideoList({
  videos,
  loading,
  error,
  isChief,
  currentUserId,
  onNew,
  onEdit,
  onDelete,
  onRefresh,
}: Props) {
  const [pendingDelete, setPendingDelete] = useState<DbVideo | null>(null);

  const published = videos.filter((video) => video.status === 'published').length;
  const drafts = videos.length - published;

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-heading text-2xl font-extrabold tracking-tight">Mes vidéos</h2>
          <p className="mt-1 text-sm text-foreground-600">
            {videos.length} vidéo{videos.length > 1 ? 's' : ''} dans la rédaction — {published} publiée
            {published > 1 ? 's' : ''}, {drafts} brouillon{drafts > 1 ? 's' : ''}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onRefresh}
            className="inline-flex items-center gap-2 whitespace-nowrap border border-foreground-950/20 px-4 py-2.5 font-label text-[11px] font-extrabold uppercase tracking-[0.14em] text-foreground-700 transition-colors hover:border-primary-600 hover:text-primary-700 cursor-pointer"
          >
            <span className="flex h-4 w-4 items-center justify-center">
              <i className="ri-refresh-line" />
            </span>
            Actualiser
          </button>
          <button
            type="button"
            onClick={onNew}
            className="inline-flex items-center gap-2 whitespace-nowrap bg-primary-800 px-4 py-2.5 font-label text-[11px] font-extrabold uppercase tracking-[0.14em] text-background-50 transition-colors hover:bg-primary-900 cursor-pointer"
          >
            <span className="flex h-4 w-4 items-center justify-center">
              <i className="ri-add-line" />
            </span>
            Nouvelle vidéo
          </button>
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-5 border-l-2 border-accent-600 bg-accent-50 px-3 py-2 text-sm text-accent-800">
          {error}
        </p>
      )}

      {loading ? (
        <div className="mt-8 flex items-center gap-3 text-sm text-foreground-600">
          <span className="flex h-4 w-4 animate-spin items-center justify-center">
            <i className="ri-loader-4-line" />
          </span>
          Chargement de vos vidéos…
        </div>
      ) : videos.length === 0 ? (
        <div className="mt-8 border border-dashed border-foreground-950/20 px-6 py-12 text-center">
          <span className="mx-auto flex h-10 w-10 items-center justify-center text-2xl text-foreground-400">
            <i className="ri-youtube-line" />
          </span>
          <p className="mt-3 font-heading text-lg font-bold">Aucune vidéo ajoutée ici pour le moment</p>
          <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-foreground-600">
            Ajoutez une vidéo avec son lien YouTube, puis saisissez vous-même le titre, la date et la
            description. Une fois publiée, elle apparaît sur la page Vidéos du site.
          </p>
        </div>
      ) : (
        <ul className="mt-6 divide-y divide-foreground-950/10 border-y border-foreground-950/10">
          {videos.map((video) => {
            const isPublished = video.status === 'published';
            const canEdit = isChief || video.author_id === currentUserId;
            return (
              <li key={video.id} className="flex flex-col gap-4 py-4 md:flex-row md:items-center md:justify-between">
                <div className="flex min-w-0 items-start gap-4">
                  <div className="h-[54px] w-24 shrink-0 overflow-hidden bg-background-100">
                    <img
                      src={youtubeThumbnail(video.youtube_id)}
                      alt={video.title_fr}
                      title={video.title_fr}
                      onError={handleThumbnailError}
                      className="h-full w-full object-cover object-center"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center whitespace-nowrap px-2 py-0.5 font-label text-[9px] font-extrabold uppercase tracking-[0.16em] ${
                          isPublished
                            ? 'bg-primary-100 text-primary-800'
                            : 'bg-secondary-100 text-secondary-800'
                        }`}
                      >
                        {isPublished ? 'Publié' : 'Brouillon'}
                      </span>
                      <span className="font-label text-[9px] font-extrabold uppercase tracking-[0.16em] text-accent-700">
                        {formatVideoDate(video.published_at, 'fr')}
                      </span>
                    </div>
                    <p className="mt-1.5 line-clamp-2 font-heading text-[16px] font-bold leading-snug text-foreground-950">
                      {video.title_fr}
                    </p>
                    <p className="mt-1 font-label text-[10px] uppercase tracking-[0.14em] text-foreground-500">
                      Modifié le {formatUpdated(video.updated_at)}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 md:justify-end">
                  {isPublished && (
                    <a
                      href="/videos"
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 whitespace-nowrap border border-foreground-950/20 px-3 py-2 font-label text-[10px] font-extrabold uppercase tracking-[0.14em] text-foreground-700 transition-colors hover:border-primary-600 hover:text-primary-700 cursor-pointer"
                    >
                      <span className="flex h-4 w-4 items-center justify-center">
                        <i className="ri-external-link-line" />
                      </span>
                      Voir
                    </a>
                  )}
                  {canEdit && (
                    <>
                      <button
                        type="button"
                        onClick={() => onEdit(video.id)}
                        className="inline-flex items-center gap-1.5 whitespace-nowrap border border-foreground-950/20 px-3 py-2 font-label text-[10px] font-extrabold uppercase tracking-[0.14em] text-foreground-700 transition-colors hover:border-primary-600 hover:text-primary-700 cursor-pointer"
                      >
                        <span className="flex h-4 w-4 items-center justify-center">
                          <i className="ri-edit-line" />
                        </span>
                        Modifier
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingDelete(video)}
                        className="warning-colors inline-flex items-center gap-1.5 whitespace-nowrap border border-foreground-950/20 px-3 py-2 font-label text-[10px] font-extrabold uppercase tracking-[0.14em] text-accent-700 transition-colors hover:border-accent-600 hover:bg-accent-50 cursor-pointer"
                      >
                        <span className="flex h-4 w-4 items-center justify-center">
                          <i className="ri-delete-bin-line" />
                        </span>
                        Supprimer
                      </button>
                    </>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {pendingDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground-950/60 px-4">
          <div className="w-full max-w-md border border-foreground-950/15 bg-background-50 p-6">
            <h3 className="font-heading text-lg font-extrabold tracking-tight">
              Supprimer cette vidéo ?
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-foreground-600">
              « {pendingDelete.title_fr} » sera retirée de la page Vidéos. La vidéo YouTube elle-même
              n’est pas supprimée.
            </p>
            <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setPendingDelete(null)}
                className="whitespace-nowrap border border-foreground-950/20 px-4 py-2.5 font-label text-[11px] font-extrabold uppercase tracking-[0.14em] text-foreground-700 transition-colors hover:border-foreground-950/40 cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={() => {
                  onDelete(pendingDelete.id);
                  setPendingDelete(null);
                }}
                className="warning-colors whitespace-nowrap bg-accent-700 px-4 py-2.5 font-label text-[11px] font-extrabold uppercase tracking-[0.14em] text-background-50 transition-colors hover:bg-accent-800 cursor-pointer"
              >
                Supprimer définitivement
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}