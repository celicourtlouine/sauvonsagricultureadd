import { useCallback, useEffect, useState } from 'react';
import { fetchEditors, removeEditor, setEditorStatus, type EditorRow } from '@/lib/editors';

interface Props {
  currentUserId: string;
}

const formatDate = (iso: string): string => {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }).format(date);
};

export default function EditorsPanel({ currentUserId }: Props) {
  const [rows, setRows] = useState<EditorRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState('');
  const [open, setOpen] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchEditors();
      setRows(data);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Impossible de charger les comptes.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const act = async (userId: string, action: 'approve' | 'block' | 'remove') => {
    setBusyId(userId);
    setError('');
    try {
      if (action === 'remove') await removeEditor(userId);
      else await setEditorStatus(userId, action === 'approve' ? 'approved' : 'blocked');
      await load();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Action impossible.');
    } finally {
      setBusyId('');
    }
  };

  const pending = rows.filter((row) => row.status === 'pending');
  const active = rows.filter((row) => row.status === 'approved');
  const blocked = rows.filter((row) => row.status === 'blocked');

  const renderRow = (row: EditorRow) => (
    <li
      key={row.user_id}
      className="flex flex-col gap-3 border-b border-foreground-950/10 py-3.5 last:border-b-0 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="min-w-0">
        <p className="truncate font-heading text-sm font-bold text-foreground-900">
          {row.full_name?.trim() || row.email}
          {row.role === 'chef' && (
            <span className="ml-2 border border-accent-600 px-1.5 py-0.5 font-label text-[9px] font-extrabold uppercase tracking-[0.12em] text-accent-700">
              Chef
            </span>
          )}
          {row.status === 'blocked' && (
            <span className="ml-2 border border-foreground-950/25 px-1.5 py-0.5 font-label text-[9px] font-extrabold uppercase tracking-[0.12em] text-foreground-600">
              Refusé
            </span>
          )}
        </p>
        <p className="truncate text-xs text-foreground-600">
          {row.email} · demande du {formatDate(row.created_at)}
        </p>
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-2">
        {row.status !== 'approved' && (
          <button
            type="button"
            disabled={busyId === row.user_id}
            onClick={() => void act(row.user_id, 'approve')}
            className="inline-flex items-center gap-1.5 whitespace-nowrap bg-primary-800 px-3 py-1.5 font-label text-[10px] font-extrabold uppercase tracking-[0.14em] text-background-50 transition-colors hover:bg-primary-900 disabled:opacity-60 cursor-pointer"
          >
            <i className="ri-check-line" /> Valider
          </button>
        )}
        {row.status === 'approved' && row.user_id !== currentUserId && (
          <button
            type="button"
            disabled={busyId === row.user_id}
            onClick={() => void act(row.user_id, 'block')}
            className="warning-colors inline-flex items-center gap-1.5 whitespace-nowrap border border-foreground-950/25 px-3 py-1.5 font-label text-[10px] font-extrabold uppercase tracking-[0.14em] text-foreground-700 transition-colors hover:border-accent-600 hover:text-accent-700 disabled:opacity-60 cursor-pointer"
          >
            <i className="ri-forbid-line" /> Retirer l’accès
          </button>
        )}
        {row.status === 'pending' && (
          <button
            type="button"
            disabled={busyId === row.user_id}
            onClick={() => void act(row.user_id, 'block')}
            className="warning-colors inline-flex items-center gap-1.5 whitespace-nowrap border border-foreground-950/25 px-3 py-1.5 font-label text-[10px] font-extrabold uppercase tracking-[0.14em] text-foreground-700 transition-colors hover:border-accent-600 hover:text-accent-700 disabled:opacity-60 cursor-pointer"
          >
            <i className="ri-close-line" /> Refuser
          </button>
        )}
        {row.user_id !== currentUserId && (
          <button
            type="button"
            disabled={busyId === row.user_id}
            onClick={() => void act(row.user_id, 'remove')}
            title="Supprimer le compte de la rédaction"
            className="warning-colors inline-flex h-8 w-8 items-center justify-center border border-foreground-950/15 text-foreground-500 transition-colors hover:border-accent-600 hover:text-accent-700 disabled:opacity-60 cursor-pointer"
          >
            <i className="ri-delete-bin-line" />
          </button>
        )}
      </div>
    </li>
  );

  return (
    <section className="mb-8 border border-foreground-950/15 bg-background-100">
      <div className="flex flex-col gap-3 border-b border-foreground-950/10 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h2 className="flex items-center gap-2 font-heading text-base font-extrabold uppercase tracking-tight">
            <i className="ri-shield-user-line text-accent-700" />
            Comptes rédaction
          </h2>
          <p className="mt-1 text-xs text-foreground-600">
            {pending.length > 0
              ? `${pending.length} demande${pending.length > 1 ? 's' : ''} en attente de votre validation.`
              : 'Aucune demande en attente.'}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => void load()}
            className="inline-flex h-8 w-8 items-center justify-center border border-foreground-950/15 text-foreground-600 transition-colors hover:text-primary-700 cursor-pointer"
            title="Actualiser"
          >
            <i className="ri-refresh-line" />
          </button>
          <button
            type="button"
            onClick={() => setOpen(!open)}
            className="inline-flex items-center gap-1.5 whitespace-nowrap border border-foreground-950/20 px-3 py-1.5 font-label text-[10px] font-extrabold uppercase tracking-[0.14em] text-foreground-700 transition-colors hover:border-primary-700 hover:text-primary-700 cursor-pointer"
          >
            <i className={open ? 'ri-arrow-up-s-line' : 'ri-arrow-down-s-line'} />
            {open ? 'Masquer' : 'Afficher'}
          </button>
        </div>
      </div>

      {open && (
        <div className="px-5 py-4">
          {error && (
            <p role="alert" className="mb-4 border-l-2 border-accent-600 bg-accent-50 px-3 py-2 text-sm text-accent-800">
              {error}
            </p>
          )}
          {loading ? (
            <div className="flex items-center gap-2 py-6 text-sm text-foreground-600">
              <span className="flex h-4 w-4 animate-spin items-center justify-center">
                <i className="ri-loader-4-line" />
              </span>
              Chargement des comptes…
            </div>
          ) : (
            <div className="grid gap-6 lg:grid-cols-2">
              <div>
                <h3 className="font-label text-[10px] font-extrabold uppercase tracking-[0.18em] text-accent-700">
                  En attente ({pending.length})
                </h3>
                {pending.length === 0 ? (
                  <p className="mt-3 text-xs text-foreground-500">Personne n’attend d’autorisation.</p>
                ) : (
                  <ul className="mt-1">{pending.map(renderRow)}</ul>
                )}
              </div>
              <div>
                <h3 className="font-label text-[10px] font-extrabold uppercase tracking-[0.18em] text-foreground-600">
                  Accès validés ({active.length})
                </h3>
                {active.length === 0 ? (
                  <p className="mt-3 text-xs text-foreground-500">Aucun compte validé.</p>
                ) : (
                  <ul className="mt-1">{active.map(renderRow)}</ul>
                )}
                {blocked.length > 0 && (
                  <>
                    <h3 className="mt-5 font-label text-[10px] font-extrabold uppercase tracking-[0.18em] text-foreground-500">
                      Refusés ({blocked.length})
                    </h3>
                    <ul className="mt-1">{blocked.map(renderRow)}</ul>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}