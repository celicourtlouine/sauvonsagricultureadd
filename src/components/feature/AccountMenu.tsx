import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { getD1Session, signOutFromD1, subscribeToD1AuthChanges, type D1Session } from '@/lib/d1Auth';
import { useLocale } from '@/hooks/useLocale';
import useTheme from '@/hooks/useTheme';
import ProfilePhoto, { AVATAR_URL } from './ProfilePhoto';

export default function AccountMenu() {
  const { t, lang, setLang } = useLocale();
  const { isDark, toggleTheme } = useTheme();
  const [session, setSession] = useState<D1Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [sessionError, setSessionError] = useState(false);
  const [photoError, setPhotoError] = useState(false);
  const [hasAvatar, setHasAvatar] = useState(false);
  const [version, setVersion] = useState(0);
  const [open, setOpen] = useState(false);
  const [languageOpen, setLanguageOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [logoutError, setLogoutError] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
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
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpen(false);
        setLanguageOpen(false);
      }
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        setLanguageOpen(false);
        triggerRef.current?.focus();
      }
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
  const name = session?.user.user_metadata.full_name.trim() || session?.user.email;
  const itemClass = 'flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-foreground-800 transition-colors hover:bg-background-100';
  return (
    <div ref={menuRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-label={t(session ? 'header.account' : 'header.login')}
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => {
          setOpen((value) => !value);
          setLanguageOpen(false);
        }}
        className="inline-flex items-center justify-center rounded-full bg-background-50 p-1 text-primary-800 transition-colors hover:bg-primary-50"
      >
        {session && hasAvatar ? (
          <img src={`${AVATAR_URL}?image=1&v=${version}`} alt="" onError={() => { setHasAvatar(false); setPhotoError(true); }} className="h-7 w-7 rounded-full object-cover" />
        ) : (
          <span className="flex h-7 w-7 items-center justify-center"><i className="ri-user-line text-base" aria-hidden="true" /></span>
        )}
      </button>
      {open && (
        <div role="dialog" aria-label={t('header.account')} className="absolute right-0 top-full z-50 mt-2 max-h-[calc(100vh-4rem)] w-72 max-w-[calc(100vw-2rem)] overflow-y-auto rounded-lg border border-background-200 bg-background-50 text-foreground-950 shadow-xl normal-case tracking-normal font-normal">
          {session ? (
            <>
              <div className="border-b border-background-200 px-4 py-3">
                <p className="break-words text-sm font-semibold">{name}</p>
                <p className="mt-1 break-all text-xs text-foreground-600">{session.user.email}</p>
              </div>
              <ProfilePhoto key={session.user.id} itemClass={itemClass} onChange={(value) => { setHasAvatar(value); setPhotoError(false); setVersion((previous) => previous + 1); }} />
              {photoError && <p role="alert" className="px-4 pb-3 text-xs text-accent-800">{t('account.avatarError')}</p>}
            </>
          ) : (
            <div className="border-b border-background-200">
              <Link to="/compte" onClick={() => setOpen(false)} className={itemClass}>
                <i className="ri-user-line text-xl" aria-hidden="true" />
                {t('header.login')}
              </Link>
            </div>
          )}

          <button type="button" onClick={() => setLanguageOpen((value) => !value)} aria-expanded={languageOpen} className={itemClass}>
            <i className="ri-global-line text-xl" aria-hidden="true" />
            <span className="flex-1">{lang === 'fr' ? 'Français' : 'English'}</span>
            <i className={languageOpen ? 'ri-arrow-down-s-line text-xl' : 'ri-arrow-right-s-line text-xl'} aria-hidden="true" />
          </button>
          {languageOpen && (
            <div aria-label={t('header.language')} className="bg-background-100 px-4 pb-2">
              {(['fr', 'en'] as const).map((language) => (
                <button
                  key={language}
                  type="button"
                  aria-pressed={lang === language}
                  onClick={() => { setLang(language); setLanguageOpen(false); }}
                  className="flex w-full items-center justify-between rounded px-9 py-2 text-left text-sm text-foreground-800 hover:bg-background-200"
                >
                  {language === 'fr' ? 'Français' : 'English'}
                  {lang === language && <i className="ri-check-line" aria-hidden="true" />}
                </button>
              ))}
            </div>
          )}
          <button type="button" role="switch" aria-checked={isDark} onClick={toggleTheme} className={itemClass}>
            <i className="ri-moon-line text-xl" aria-hidden="true" />
            <span className="flex-1">{t('accountMenu.darkMode')}</span>
            <span aria-hidden="true" className={`flex h-5 w-9 items-center rounded-full border p-0.5 ${isDark ? 'justify-end border-primary-700 bg-primary-700' : 'justify-start border-foreground-400 bg-background-100'}`}>
              <span className={`h-3 w-3 rounded-full ${isDark ? 'bg-background-50' : 'bg-foreground-500'}`} />
            </span>
          </button>
          <div className="border-t border-background-200">
            <Link to="/contact" onClick={() => setOpen(false)} className={itemClass}>
              <i className="ri-mail-line text-xl" aria-hidden="true" />
              {t('accountMenu.contact')}
            </Link>
          </div>
          {session && (
            <div className="border-t border-background-200">
              {logoutError && <p role="alert" className="px-4 pt-3 text-xs text-accent-800">{t('account.errGeneric')}</p>}
              <button type="button" disabled={busy} onClick={() => void signOut()} className={`${itemClass} disabled:opacity-60`}>
                <i className="ri-logout-box-r-line text-xl" aria-hidden="true" />
                {t('account.signOut')}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
