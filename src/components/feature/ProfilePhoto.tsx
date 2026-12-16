import { useEffect, useState, type ChangeEvent } from 'react';
import { useLocale } from '@/hooks/useLocale';

export const AVATAR_URL = '/api/auth/avatar';

export default function ProfilePhoto({ onChange }: { onChange: (hasAvatar: boolean) => void }) {
  const { t } = useLocale();
  const [hasAvatar, setHasAvatar] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    const load = async () => {
      try {
        const response = await fetch(AVATAR_URL, { signal: controller.signal, cache: 'no-store' });
        if (!response.ok) throw new Error('Photo de profil indisponible.');
        const data: { hasAvatar?: unknown } = await response.json();
        if (typeof data.hasAvatar !== 'boolean') throw new Error('Réponse invalide.');
        setHasAvatar(data.hasAvatar);
      } catch {
        if (!controller.signal.aborted) setError(t('account.avatarError'));
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };
    void load();
    return () => controller.abort();
  }, [t]);

  const upload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setError('');
    setNotice('');
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size === 0 || file.size > 5 * 1024 * 1024) {
      setError(t('account.avatarInvalid'));
      return;
    }
    setBusy(true);
    try {
      const form = new FormData();
      form.set('file', file);
      const response = await fetch(AVATAR_URL, { method: 'POST', body: form });
      if (!response.ok) throw new Error('Téléversement impossible.');
      setHasAvatar(true);
      onChange(true);
      setNotice(t('account.avatarSaved'));
    } catch {
      setError(t('account.avatarError'));
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    setError('');
    setNotice('');
    setBusy(true);
    try {
      const response = await fetch(AVATAR_URL, { method: 'DELETE' });
      if (!response.ok) throw new Error('Suppression impossible.');
      setHasAvatar(false);
      onChange(false);
      setNotice(t('account.avatarRemoved'));
    } catch {
      setError(t('account.avatarError'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="mt-5 border-t border-background-200 pt-5">
      <h3 className="font-heading text-base font-bold">{t('account.avatarTitle')}</h3>
      <p className="mt-1 text-xs text-foreground-600">{t('account.avatarHint')}</p>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <label className={`rounded-full border border-foreground-950/20 px-4 py-2 font-label text-[11px] font-bold uppercase tracking-[0.1em] ${busy || loading ? 'opacity-60' : 'cursor-pointer hover:border-primary-700'}`}>
          {t(hasAvatar ? 'account.avatarReplace' : 'account.avatarChoose')}
          <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={busy || loading} onChange={(event) => void upload(event)} />
        </label>
        {hasAvatar && (
          <button type="button" disabled={busy || loading} onClick={() => void remove()} className="text-xs font-semibold text-foreground-700 underline disabled:opacity-60">
            {t('account.avatarRemove')}
          </button>
        )}
      </div>
      {error && <p role="alert" className="mt-3 text-sm text-accent-800">{error}</p>}
      {notice && <p role="status" className="mt-3 text-sm text-primary-700">{notice}</p>}
    </section>
  );
}
