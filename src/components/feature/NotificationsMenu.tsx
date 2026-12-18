import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useLocale } from '@/hooks/useLocale';
import { subscribeToD1AuthChanges } from '@/lib/d1Auth';

interface NotificationArticle {
  slug: string;
  section: string;
  title_fr: string;
  title_en: string | null;
  published_at: string | null;
}

type MenuState =
  | { status: 'loading' | 'login' | 'subscribe' | 'error' }
  | { status: 'ready'; articles: NotificationArticle[] };

function isArticle(value: unknown): value is NotificationArticle {
  if (!value || typeof value !== 'object') return false;
  const article = value as Record<string, unknown>;
  return typeof article.slug === 'string' && typeof article.section === 'string'
    && typeof article.title_fr === 'string'
    && (typeof article.title_en === 'string' || article.title_en === null)
    && (typeof article.published_at === 'string' || article.published_at === null);
}

function formatDate(value: string | null, lang: 'fr' | 'en'): string {
  if (!value) return '';
  const normalized = /^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d$/.test(value)
    ? `${value.replace(' ', 'T')}Z`
    : value;
  const date = new Date(normalized);
  return Number.isNaN(date.getTime()) ? '' : new Intl.DateTimeFormat(
    lang === 'fr' ? 'fr-FR' : 'en-US',
    { day: 'numeric', month: 'long', year: 'numeric' },
  ).format(date);
}

export default function NotificationsMenu() {
  const { t, lang } = useLocale();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [retry, setRetry] = useState(0);
  const [state, setState] = useState<MenuState>({ status: 'loading' });
  const [subscribing, setSubscribing] = useState(false);
  const [subscribeError, setSubscribeError] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => subscribeToD1AuthChanges(() => setOpen(false)), []);

  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    setState({ status: 'loading' });
    const load = async () => {
      try {
        const response = await fetch('/api/notifications', {
          credentials: 'same-origin',
          cache: 'no-store',
          signal: controller.signal,
        });
        if (response.status === 401) {
          setState({ status: 'login' });
        } else if (response.status === 403) {
          setState({ status: 'subscribe' });
        } else {
          if (!response.ok) throw new Error(`Notifications: ${response.status}`);
          const payload: unknown = await response.json();
          if (!payload || typeof payload !== 'object' || !('data' in payload)
            || !Array.isArray(payload.data) || !payload.data.every(isArticle)) {
            throw new Error('Réponse de notifications invalide.');
          }
          setState({ status: 'ready', articles: payload.data });
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error('Impossible de charger les notifications', error);
          setState({ status: 'error' });
        }
      }
    };
    void load();
    return () => controller.abort();
  }, [open, retry]);

  useEffect(() => {
    if (!open) return;
    const outside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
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

  const subscribe = async () => {
    setSubscribing(true);
    setSubscribeError(false);
    try {
      const response = await fetch('/api/notifications', { method: 'POST', credentials: 'same-origin' });
      if (!response.ok) throw new Error(`Inscription: ${response.status}`);
      const payload: unknown = await response.json();
      if (!payload || typeof payload !== 'object' || !('success' in payload) || payload.success !== true) {
        throw new Error('Réponse d’inscription invalide.');
      }
      setRetry((value) => value + 1);
    } catch (error) {
      console.error('Impossible de s’inscrire à l’infolettre', error);
      setSubscribeError(true);
    } finally {
      setSubscribing(false);
    }
  };

  return (
    <div ref={menuRef}>
      <button
        ref={triggerRef}
        type="button"
        aria-label={t('notifications.title')}
        aria-expanded={open}
        aria-controls="notifications-panel"
        aria-haspopup="dialog"
        onClick={() => setOpen((value) => !value)}
        className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-background-50 text-primary-800 transition-colors hover:bg-primary-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-background-50"
      >
        <i className="ri-notification-3-line text-lg" aria-hidden="true" />
      </button>
      {open && (
        <div id="notifications-panel" role="dialog" aria-label={t('notifications.title')} className="absolute right-0 top-full z-50 mt-2 max-h-[calc(100vh-4rem)] w-80 max-w-[calc(100vw-2rem)] overflow-y-auto rounded-lg border border-background-200 bg-background-50 text-foreground-950 shadow-xl normal-case tracking-normal font-normal">
          <h2 className="border-b border-background-200 px-4 py-3 text-sm font-bold">{t('notifications.title')}</h2>
          {state.status === 'loading' && <p role="status" className="px-4 py-4 text-sm">{t('notifications.loading')}</p>}
          {state.status === 'login' && (
            <div className="px-4 py-4 text-sm">
              <p>{t('notifications.loginHint')}</p>
              <Link to="/compte" onClick={() => setOpen(false)} className="mt-3 inline-block font-bold text-primary-700 underline">{t('header.login')}</Link>
            </div>
          )}
          {state.status === 'subscribe' && (
            <div className="px-4 py-4 text-sm">
              <p>{t('notifications.subscribeHint')}</p>
              {subscribeError && <p role="alert" className="mt-3">{t('notifications.subscribeError')}</p>}
              <button type="button" disabled={subscribing} onClick={() => void subscribe()} className="mt-3 font-bold text-primary-700 underline disabled:opacity-60">
                {t(subscribing ? 'notifications.subscribing' : 'notifications.subscribe')}
              </button>
            </div>
          )}
          {state.status === 'error' && (
            <div className="px-4 py-4 text-sm">
              <p role="alert">{t('notifications.error')}</p>
              <button type="button" onClick={() => setRetry((value) => value + 1)} className="mt-3 font-bold text-primary-700 underline">{t('notifications.retry')}</button>
            </div>
          )}
          {state.status === 'ready' && (
            state.articles.length === 0
              ? <p className="px-4 py-4 text-sm">{t('notifications.empty')}</p>
              : <ul>
                  {state.articles.map((article) => {
                    const date = formatDate(article.published_at, lang);
                    return (
                      <li key={`${article.section}/${article.slug}`} className="border-b border-background-200 last:border-0">
                        <Link to={`/${encodeURIComponent(article.section)}/${encodeURIComponent(article.slug)}`} onClick={() => setOpen(false)} className="block px-4 py-3 text-sm hover:bg-background-100 focus-visible:bg-background-100">
                          <span className="block font-semibold">{lang === 'en' ? article.title_en?.trim() || article.title_fr : article.title_fr}</span>
                          {date && <time dateTime={article.published_at ?? undefined} className="mt-1 block text-xs text-foreground-600">{date}</time>}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
          )}
        </div>
      )}
    </div>
  );
}
