import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { getD1Session, signOutFromD1, subscribeToD1AuthChanges, type D1Session } from '@/lib/d1Auth';
import { useLocale } from '@/hooks/useLocale';
import ProfilePhoto, { AVATAR_URL } from './ProfilePhoto';

export default function AccountMenu() {
  const { t } = useLocale();
  const [session, setSession] = useState<D1Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [sessionError, setSessionError] = useState(false);
  const [photoError, setPhotoError] = useState(false);
  const [hasAvatar, setHasAvatar] = useState(false);
  const [version, setVersion] = useState(0);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [logoutError, setLogoutError] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;
    let generation = 0;
    const refresh = async () => {
      const current = ++generation;
      try {
        const next = await getD1Session();
        if (!active || current !== generation) return;
        setSessionError(false);
        setHasAvatar(false);
        setPhotoError(false);
        setSession(next);
        if (!next) {
          setOpen(false);
          return;
        }
        try {
          const response = await fetch(AVATAR_URL, { cache: 'no-store' });
          if (!response.ok) throw new Error('Photo de profil indisponible.');
          const data: { hasAvatar?: unknown } = await response.json();
          if (typeof data.hasAvatar !== 'boolean') throw new Error('Réponse invalide.');
          if (active && current === generation) setHasAvatar(data.hasAvatar);
        } catch {
          if (active && current === generation) setPhotoError(true);
        }
      } catch {
        if (active && current === generation) setSessionError(true);
      } finally {
        if (active && current === generation) setLoading(false);
      }
    };
    void refresh();
    const unsubscribe = subscribeToD1AuthChanges(() => void refresh());
    return () => {
      active = false;
      unsubscribe();
    };
  }, [retry]);

  useEffect(() => {
    if (!open) return;
    const outside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('mousedown', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  const signOut = async () => {
    setBusy(true);
    setLogoutError(false);
    try {
      await signOutFromD1();
      setSession(null);
      setHasAvatar(false);
      setOpen(false);
    } catch {
      setLogoutError(true);
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return <span className="text-[9px] normal-case" role="status">{t('account.loading')}</span>;
  }
  if (sessionError) {
    return (
      <div ref={menuRef} className="relative">
        <button
          type="button"
          aria-label={t('account.sessionError')}
          aria-expanded={open}
          aria-haspopup="dialog"
          onClick={() => setOpen((value) => !value)}
          className="inline-flex items-center gap-1 rounded-full bg-background-50 px-2 py-2 text-primary-800"
        >
          <i className="ri-user-line text-sm" aria-hidden="true" />
          <span className="text-[9px] sm:text-[11px] normal-case tracking-normal">{t('header.account')}</span>
          <i className="ri-error-warning-line text-accent-700" aria-hidden="true" />
        </button>
        {open && (
          <div role="dialog" aria-label={t('header.account')} className="absolute right-0 top-full z-50 mt-2 w-72 max-w-[calc(100vw-2.5rem)] rounded-lg border border-background-200 bg-background-50 p-4 text-foreground-950 shadow-xl normal-case tracking-normal font-normal">
            <p role="alert" className="text-sm">{t('account.sessionError')}</p>
            <button type="button" onClick={() => { setOpen(false); setLoading(true); setRetry((value) => value + 1); }} className="mt-3 rounded-full border border-foreground-950/20 px-4 py-2 text-xs font-bold hover:border-primary-700">
              {t('account.sessionRetry')}
            </button>
          </div>
        )}
      </div>
    );
  }
  if (!session) {
    return (
      <Link to="/compte" className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-background-50 px-2 py-2 font-label text-[9px] sm:text-[11px] font-extrabold uppercase tracking-normal sm:tracking-[0.1em] text-primary-800 transition-colors hover:bg-primary-50">
        <i className="ri-user-line text-sm" aria-hidden="true" />
        {t('header.login')}
      </Link>
    );
  }

  const name = session.user.user_metadata.full_name.trim() || session.user.email;
  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        aria-label={t('header.account')}
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpen((value) => !value)}
        className="inline-flex items-center gap-1 rounded-full bg-background-50 p-1 pr-2 text-primary-800 transition-colors hover:bg-primary-50"
      >
        {hasAvatar ? (
          <img src={`${AVATAR_URL}?image=1&v=${version}`} alt="" onError={() => { setHasAvatar(false); setPhotoError(true); }} className="h-7 w-7 rounded-full object-cover" />
        ) : (
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary-700 text-background-50"><i className="ri-user-line text-sm" /></span>
        )}
        <span className="max-w-[90px] truncate text-[9px] sm:text-[11px] normal-case tracking-normal">{name}</span>
        <i className="ri-arrow-down-s-line text-sm" aria-hidden="true" />
      </button>
      {open && (
        <div role="dialog" aria-label={t('header.account')} className="absolute right-0 top-full z-50 mt-2 w-72 max-w-[calc(100vw-2.5rem)] rounded-lg border border-background-200 bg-background-50 p-4 text-foreground-950 shadow-xl normal-case tracking-normal font-normal">
          <p className="break-words font-heading text-base font-bold">{name}</p>
          <p className="mt-1 break-all text-xs text-foreground-600">{session.user.email}</p>
          <ProfilePhoto key={session.user.id} onChange={(value) => { setHasAvatar(value); setPhotoError(false); setVersion((previous) => previous + 1); }} />
          {photoError && <p role="alert" className="mt-2 text-xs text-accent-800">{t('account.avatarError')}</p>}
          {logoutError && <p role="alert" className="mt-2 text-xs text-accent-800">{t('account.errGeneric')}</p>}
          <button type="button" disabled={busy} onClick={() => void signOut()} className="mt-4 rounded-full border border-foreground-950/20 px-4 py-2 text-xs font-bold hover:border-primary-700 disabled:opacity-60">
            <i className="ri-logout-box-r-line" aria-hidden="true" /> {t('account.signOut')}
          </button>
        </div>
      )}
    </div>
  );
}
