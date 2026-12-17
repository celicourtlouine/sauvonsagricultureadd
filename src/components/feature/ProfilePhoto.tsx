import { useEffect, useState, type ChangeEvent } from 'react';
import { useLocale } from '@/hooks/useLocale';

export const AVATAR_URL = '/api/auth/avatar';

export default function ProfilePhoto({ onChange, itemClass }: { onChange: (hasAvatar: boolean) => void; itemClass: string }) {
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
    <section>
      <label className={`${itemClass} focus-within:outline focus-within:outline-2 focus-within:outline-primary-700 ${busy || loading ? 'opacity-60' : 'cursor-pointer'}`}>
        <i className="ri-camera-line text-xl" aria-hidden="true" />
        {t('account.avatarChoose')}
        <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={busy || loading} onChange={(event) => void upload(event)} />
      </label>
      {hasAvatar && (
        <button type="button" disabled={busy || loading} onClick={() => void remove()} className={`${itemClass} disabled:opacity-60`}>
          <i className="ri-delete-bin-line text-xl" aria-hidden="true" />
          {t('account.avatarRemove')}
        </button>
      )}
      {error && <p role="alert" className="px-4 pb-3 text-sm text-accent-800">{error}</p>}
      {notice && <p role="status" className="px-4 pb-3 text-sm text-primary-700">{notice}</p>}
    </section>
  );
}
