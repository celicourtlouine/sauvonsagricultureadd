import { useState } from 'react';
import type { DbArticle } from '@/lib/articles';
import { sectionLabelFr } from '@/lib/articles';

interface Props {
  mode: 'articles' | 'reportages';
  articles: DbArticle[];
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

export default function ArticleList({
  mode,
  articles,
  loading,
  error,
  isChief,
  currentUserId,
  onNew,
  onEdit,
  onDelete,
  onRefresh,
}: Props) {
  const [pendingDelete, setPendingDelete] = useState<DbArticle | null>(null);

  const isReportageMode = mode === 'reportages';
  const published = articles.filter((article) => article.status === 'published' && article.section !== 'chroniques').length;
  const hidden = articles.filter((article) => article.status === 'published' && article.section === 'chroniques').length;
  const drafts = articles.filter((article) => article.status === 'draft').length;

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-heading text-2xl font-extrabold tracking-tight">
            {isReportageMode ? 'Mes reportages' : 'Mes articles'}
          </h2>
          <p className="mt-1 text-sm text-foreground-600">
            {articles.length} {isReportageMode ? 'reportage' : 'article'}
            {articles.length > 1 ? 's' : ''} — {published} publié
            {published > 1 ? 's' : ''}, {drafts} brouillon{drafts > 1 ? 's' : ''}
            {hidden > 0 && `, ${hidden} masqué${hidden > 1 ? 's' : ''}`}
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
            {isReportageMode ? 'Nouveau reportage' : 'Nouvel article'}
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
          Chargement de vos articles…
        </div>
      ) : articles.length === 0 ? (
        <div className="mt-8 border border-dashed border-foreground-950/20 px-6 py-14 text-center">
          <span className="mx-auto flex h-10 w-10 items-center justify-center text-2xl text-foreground-400">
            <i className="ri-file-text-line" />
          </span>
          <p className="mt-3 font-heading text-lg font-bold">
            {isReportageMode ? 'Aucun reportage pour le moment' : 'Aucun article pour le moment'}
          </p>
          <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-foreground-600">
            {isReportageMode
              ? 'Créez votre première série : titre, texte, puis une galerie de photos avec leurs légendes.'
              : 'Rédigez votre premier texte, enregistrez-le en brouillon puis publiez-le quand il est prêt.'}
          </p>
        </div>
      ) : (
        <ul className="mt-6 divide-y divide-foreground-950/10 border-y border-foreground-950/10">
          {articles.map((article) => {
            const isPublished = article.status === 'published';
            const canEdit = isChief || article.author_id === currentUserId;
            return (
              <li key={article.id} className="flex flex-col gap-3 py-4 md:flex-row md:items-center md:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center whitespace-nowrap px-2 py-0.5 font-label text-[9px] font-extrabold uppercase tracking-[0.16em] ${
                        isPublished
                          ? 'bg-primary-100 text-primary-800'
                          : 'bg-secondary-100 text-secondary-800'
                      }`}
                    >
                      {isPublished && article.section === 'chroniques'
                        ? 'Masqué du site'
                        : isPublished ? 'Publié' : 'Brouillon'}
                    </span>
                    <span className="font-label text-[9px] font-extrabold uppercase tracking-[0.16em] text-accent-700">
                      {sectionLabelFr(article.section)}
                    </span>
                  </div>
                  <p className="mt-1.5 truncate font-heading text-[16px] font-bold leading-snug text-foreground-950">
                    {article.title_fr}
                  </p>
                  <p className="mt-1 font-label text-[10px] uppercase tracking-[0.14em] text-foreground-500">
                    {article.author || 'Auteur non renseigné'} · modifié le {formatUpdated(article.updated_at)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 md:justify-end">
                  {isPublished && article.section !== 'chroniques' && (
                    <a
                      href={`/${article.section}/${article.slug}`}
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
                        onClick={() => onEdit(article.id)}
                        className="inline-flex items-center gap-1.5 whitespace-nowrap border border-foreground-950/20 px-3 py-2 font-label text-[10px] font-extrabold uppercase tracking-[0.14em] text-foreground-700 transition-colors hover:border-primary-600 hover:text-primary-700 cursor-pointer"
                      >
                        <span className="flex h-4 w-4 items-center justify-center">
                          <i className="ri-edit-line" />
                        </span>
                        Modifier
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingDelete(article)}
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
              {isReportageMode ? 'Supprimer ce reportage ?' : 'Supprimer cet article ?'}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-foreground-600">
              « {pendingDelete.title_fr} », ses commentaires et leurs réponses seront définitivement supprimés de la base de données. Cette action est irréversible.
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