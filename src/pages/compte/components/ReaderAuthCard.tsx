import { useEffect, useState, type FormEvent } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabaseClient';
import { subscribeToNewsletter } from '@/lib/newsletter';
import { useLocale } from '@/hooks/useLocale';

type Mode = 'signup' | 'login';

const REMEMBERED_EMAIL_KEY = 'sla.reader.email';

export default function ReaderAuthCard() {
  const { t } = useLocale();
  const [mode, setMode] = useState<Mode>('signup');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notify, setNotify] = useState('');
  const [newsletterOptIn, setNewsletterOptIn] = useState(true);
  const [newsletterIssue, setNewsletterIssue] = useState('');
  const [session, setSession] = useState<Session | null>(null);
  const [checking, setChecking] = useState(true);
  const [rememberEmail, setRememberEmail] = useState(true);

  useEffect(() => {
    let active = true;

    const bootstrap = async () => {
      try {
        const saved = window.localStorage.getItem(REMEMBERED_EMAIL_KEY);
        if (saved && active) setEmail(saved);
      } catch {
        /* stockage local indisponible */
      }
      try {
        const { data } = await supabase.auth.getSession();
        if (!active) return;
        setSession(data.session);
      } catch {
        if (active) setSession(null);
      } finally {
        if (active) setChecking(false);
      }
    };

    void bootstrap();

    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });

    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);

  const switchMode = (next: Mode) => {
    setMode(next);
    setError('');
    setNotify('');
  };

  const persistEmail = (value: string) => {
    try {
      if (rememberEmail) {
        window.localStorage.setItem(REMEMBERED_EMAIL_KEY, value);
      } else {
        window.localStorage.removeItem(REMEMBERED_EMAIL_KEY);
      }
    } catch {
      /* stockage local indisponible */
    }
  };

  const signInWithGoogle = async () => {
    setError('');
    setNotify('');
    setBusy(true);
    try {
      const basePath = __BASE_PATH__.split('/').filter(Boolean).join('/');
      const pathPrefix = basePath ? `/${basePath}` : '';
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}${pathPrefix}/compte`,
          queryParams: { prompt: 'select_account' },
        },
      });
      if (oauthError) {
        const raw = (oauthError.message || '').toLowerCase();
        const providerNotReady =
          raw.includes('provider is not enabled') ||
          raw.includes('unsupported provider') ||
          raw.includes('validation failed');
        setError(providerNotReady ? t('account.googleUnavailable') : t('account.googleFailed'));
      }
    } catch {
      setError(t('account.googleFailed'));
    } finally {
      setBusy(false);
    }
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setNotify('');
    setNewsletterIssue('');

    if (!email.trim() || !password.trim() || (mode === 'signup' && !fullName.trim())) {
      setError(t('account.errRequired'));
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError(t('account.errEmail'));
      return;
    }
    if (password.length < 6) {
      setError(t('account.errPassword'));
      return;
    }

    setBusy(true);
    try {
      if (mode === 'signup') {
        const cleanEmail = email.trim();
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: { data: { full_name: fullName.trim(), newsletter: newsletterOptIn } },
        });
        if (signUpError) {
          const message = signUpError.message.toLowerCase();
          if (message.includes('already') || message.includes('registered')) {
            setError(t('account.errExists'));
          } else {
            setError(signUpError.message || t('account.errGeneric'));
          }
          return;
        }

        let subscribed = false;
        if (newsletterOptIn) {
          const result = await subscribeToNewsletter(cleanEmail);
          subscribed = result.ok;
          if (!result.ok) setNewsletterIssue(t('account.newsletterFailed'));
        }

        if (!data.session) {
          setNotify(subscribed ? t('account.checkEmailNewsletter') : t('account.checkEmail'));
          setFullName('');
          setEmail('');
          setPassword('');
          return;
        }
        persistEmail(cleanEmail);
        setNotify(subscribed ? t('account.signedNewsletter') : t('account.signedText'));
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInError) {
          const message = signInError.message.toLowerCase();
          setError(
            message.includes('invalid') || message.includes('credentials')
              ? t('account.errInvalid')
              : signInError.message || t('account.errGeneric'),
          );
          return;
        }
        persistEmail(email.trim());
        setPassword('');
        setNotify(t('account.signedText'));
      }
    } catch {
      setError(t('account.errGeneric'));
    } finally {
      setBusy(false);
    }
  };

  const signOut = async () => {
    setBusy(true);
    try {
      await supabase.auth.signOut();
      setNotify('');
      setMode('signup');
    } finally {
      setBusy(false);
    }
  };

  if (checking) {
    return (
      <div className="min-w-0 border border-background-200 bg-background-50 rounded-lg p-6 md:p-8">
        <p className="text-sm text-foreground-600">{t('account.loading')}</p>
      </div>
    );
  }

  if (session) {
    const meta = session.user.user_metadata as { full_name?: string } | null;
    const name = meta?.full_name?.trim() || session.user.email || '';
    return (
      <div className="min-w-0 border border-background-200 bg-background-50 rounded-lg p-6 md:p-8">
        <span className="inline-flex items-center gap-2 rounded-full bg-primary-50 px-3 py-1 font-label text-[10px] font-extrabold uppercase tracking-[0.16em] text-primary-700">
          <i className="ri-checkbox-circle-line text-sm" />
          {t('account.signedTitle')}
        </span>
        <h2 className="mt-4 font-heading font-extrabold text-xl md:text-2xl leading-snug break-words">
          {name}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-foreground-700">{t('account.signedText')}</p>
        <div className="mt-5 border-t border-background-200 pt-5 flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={signOut}
            disabled={busy}
            className="inline-flex items-center justify-center gap-2 whitespace-nowrap px-5 py-3 rounded-full border border-foreground-950/20 font-label text-[11px] font-extrabold uppercase tracking-[0.14em] hover:border-primary-700 hover:text-primary-700 cursor-pointer transition-colors disabled:opacity-60"
          >
            <i className="ri-logout-box-r-line" /> {t('account.signOut')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-w-0 border border-background-200 bg-background-50 rounded-lg p-6 md:p-8">
      <div className="inline-flex items-center gap-1 rounded-full bg-background-100 p-1">
        <button
          type="button"
          onClick={() => switchMode('signup')}
          aria-pressed={mode === 'signup'}
          className={`px-3.5 py-1.5 rounded-full font-label text-[11px] font-extrabold uppercase tracking-[0.12em] cursor-pointer transition-colors ${
            mode === 'signup' ? 'bg-primary-700 text-background-50' : 'text-foreground-600 hover:text-primary-700'
          }`}
        >
          {t('account.tabSignup')}
        </button>
        <button
          type="button"
          onClick={() => switchMode('login')}
          aria-pressed={mode === 'login'}
          className={`px-3.5 py-1.5 rounded-full font-label text-[11px] font-extrabold uppercase tracking-[0.12em] cursor-pointer transition-colors ${
            mode === 'login' ? 'bg-primary-700 text-background-50' : 'text-foreground-600 hover:text-primary-700'
          }`}
        >
          {t('account.tabLogin')}
        </button>
      </div>

      <button
        type="button"
        onClick={signInWithGoogle}
        disabled={busy}
        className="mt-6 box-border flex w-full items-center justify-center gap-3 whitespace-nowrap rounded-full border border-background-300 bg-background-50 px-6 py-3 font-label text-[11px] font-extrabold uppercase tracking-[0.14em] text-foreground-900 hover:border-primary-600 hover:text-primary-700 cursor-pointer transition-colors disabled:opacity-60"
      >
        <span className="flex h-5 w-5 shrink-0 items-center justify-center">
          <img
            src="https://www.gstatic.com/images/branding/googleg/1x/googleg_standard_color_128dp.png"
            alt="Google"
            title="Google"
            width={20}
            height={20}
            className="h-5 w-5 object-contain"
          />
        </span>
        {t('account.google')}
      </button>

      <div className="mt-5 flex items-center gap-3">
        <span className="h-px flex-1 bg-background-200" />
        <span className="font-label text-[10px] font-extrabold uppercase tracking-[0.18em] text-foreground-400">
          {t('account.or')}
        </span>
        <span className="h-px flex-1 bg-background-200" />
      </div>

      <form onSubmit={submit} className="mt-5" noValidate>
        {mode === 'signup' && (
          <div className="min-w-0">
            <label htmlFor="account-name" className="block font-label text-[10px] font-extrabold uppercase tracking-[0.16em] text-foreground-600">
              {t('account.nameLabel')}
            </label>
            <input
              id="account-name"
              name="full_name"
              type="text"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              placeholder={t('account.namePlaceholder')}
              autoComplete="name"
              className="box-border mt-2 w-full px-4 py-3 text-sm rounded-md border border-background-300 bg-background-50 text-foreground-950 placeholder:text-foreground-400 focus:border-primary-600 focus:outline-none"
            />
          </div>
        )}

        <div className="min-w-0 mt-4">
          <label htmlFor="account-email" className="block font-label text-[10px] font-extrabold uppercase tracking-[0.16em] text-foreground-600">
            {t('account.emailLabel')}
          </label>
          <input
            id="account-email"
            name="email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder={t('account.emailPlaceholder')}
            autoComplete="email"
            className="box-border mt-2 w-full px-4 py-3 text-sm rounded-md border border-background-300 bg-background-50 text-foreground-950 placeholder:text-foreground-400 focus:border-primary-600 focus:outline-none"
          />
        </div>

        <div className="min-w-0 mt-4">
          <label htmlFor="account-password" className="block font-label text-[10px] font-extrabold uppercase tracking-[0.16em] text-foreground-600">
            {t('account.passwordLabel')}
          </label>
          <div className="relative mt-2">
            <input
              id="account-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder={t('account.passwordPlaceholder')}
              autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
              className="box-border w-full px-4 py-3 pr-12 text-sm rounded-md border border-background-300 bg-background-50 text-foreground-950 placeholder:text-foreground-400 focus:border-primary-600 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? t('account.hidePassword') : t('account.showPassword')}
              className="absolute right-1 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center rounded-full text-foreground-500 hover:text-foreground-900 cursor-pointer"
            >
              <i className={showPassword ? 'ri-eye-off-line' : 'ri-eye-line'} />
            </button>
          </div>
          <p className="mt-1.5 text-[11px] text-foreground-500">{t('account.passwordHint')}</p>
        </div>

        {mode === 'signup' && (
          <label htmlFor="account-newsletter" className="mt-5 flex items-start gap-3 rounded-md border border-background-200 bg-background-100 px-3.5 py-3 cursor-pointer">
            <input
              id="account-newsletter"
              name="newsletter"
              type="checkbox"
              checked={newsletterOptIn}
              onChange={(ev) => setNewsletterOptIn(ev.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-primary-700"
            />
            <span className="min-w-0">
              <span className="block font-label text-[10px] font-extrabold uppercase tracking-[0.14em] text-primary-800">
                {t('account.newsletterOptIn')}
              </span>
              <span className="mt-1 block text-[11px] leading-relaxed text-foreground-600">
                {t('account.newsletterOptInHint')}
              </span>
            </span>
          </label>
        )}

        <label htmlFor="account-remember" className="mt-4 flex items-start gap-3 cursor-pointer">
          <input
            id="account-remember"
            name="remember"
            type="checkbox"
            checked={rememberEmail}
            onChange={(ev) => setRememberEmail(ev.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-primary-700"
          />
          <span className="min-w-0 text-[12px] leading-relaxed text-foreground-600">
            {t('account.remember')}
          </span>
        </label>

        {error && (
          <p role="alert" className="mt-4 border-l-2 border-accent-600 bg-accent-50 px-3 py-2 text-sm text-accent-900 rounded-r-md">
            {error}
          </p>
        )}
        {notify && (
          <p className="mt-4 border-l-2 border-primary-600 bg-primary-50 px-3 py-2 text-sm text-primary-900 rounded-r-md">
            {notify}
          </p>
        )}
        {newsletterIssue && (
          <p role="alert" className="mt-3 border-l-2 border-accent-500 bg-accent-50 px-3 py-2 text-sm text-accent-900 rounded-r-md">
            {newsletterIssue}
          </p>
        )}

        <button
          type="submit"
          disabled={busy}
          className="mt-5 w-full whitespace-nowrap px-6 py-3 rounded-full bg-primary-700 text-background-50 font-label text-[11px] font-extrabold uppercase tracking-[0.16em] hover:bg-primary-800 cursor-pointer transition-colors disabled:opacity-60"
        >
          {busy ? t('account.busy') : mode === 'signup' ? t('account.signupSubmit') : t('account.loginSubmit')}
        </button>

        <p className="mt-4 text-[11px] leading-relaxed text-foreground-500">{t('account.terms')}</p>
      </form>
    </div>
  );
}