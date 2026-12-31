import { useState, type FormEvent } from 'react';
import { useLocale } from '@/hooks/useLocale';
import { subscribeToNewsletter } from '@/lib/newsletter';
import { platformImage } from '@/lib/platformServices';

export default function Newsletter() {
  const { t } = useLocale();
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [formError, setFormError] = useState('');

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const trap = String(data.get('company_alt') || '').trim();
    if (trap) { setStatus('success'); return; }
    const email = String(data.get('email') || '').trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setFormError(t('newsletter.invalidEmail'));
      setStatus('error');
      return;
    }
    setStatus('loading');
    setFormError('');
    const result = await subscribeToNewsletter(email);
    if (result.ok) {
      setStatus('success');
      form.reset();
    } else {
      setFormError(result.message || t('newsletter.failed'));
      setStatus('error');
    }
  };

  return (
    <section id="newsletter" className="relative pt-8 md:pt-10 pb-12 md:pb-16 overflow-hidden">
      <img src={platformImage('query=Wide%20view%20of%20lush%20green%20Haitian%20countryside%20with%20farmland%20and%20palm%20trees%20at%20sunrise%2C%20soft%20golden%20haze%2C%20cinematic%20landscape%20photography%2C%20calm%20atmosphere&width=1920&height=800&seq=sla-nl-bg&orientation=landscape')} alt="Campagne haïtienne" loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-cover object-top" />
      <div className="absolute inset-0 bg-primary-900/80 dark:bg-foreground-50/85" />
      <div className="relative px-4 md:px-8 flex flex-col lg:flex-row items-center justify-between gap-8">
        <div className="max-w-xl text-background-50 dark:text-background-950">
          <span className="font-label text-[11px] uppercase tracking-[0.25em] font-extrabold text-accent-400">{t('newsletter.kicker')}</span>
          <h2 className="mt-2 font-heading font-light text-lg md:text-xl leading-relaxed">{t('newsletter.title')}</h2>
        </div>
        <form id="newsletter-form" data-site-form onSubmit={handleSubmit} className="w-full lg:w-[480px] relative">
          <input type="text" name="company_alt" className="nl-extra-field" tabIndex={-1} autoComplete="off" aria-hidden="true" readOnly onFocus={(ev) => ev.currentTarget.removeAttribute('readonly')} />
          <div className="flex flex-col sm:flex-row bg-background-50 sm:rounded-full p-1.5 gap-2">
            <input type="email" name="email" required placeholder={t('newsletter.placeholder')} className="w-full box-border flex-1 min-w-0 px-5 py-3 text-sm bg-transparent outline-none text-foreground-950" />
            <button type="submit" disabled={status === 'loading'} className="whitespace-nowrap px-6 py-3 rounded-full bg-accent-500 text-white font-bold text-sm hover:bg-accent-400 cursor-pointer disabled:opacity-60">
              {status === 'loading' ? t('newsletter.sending') : t('newsletter.submit')}
            </button>
          </div>
          {status === 'success' && <p className="mt-3 text-sm text-accent-300 font-semibold">{t('newsletter.success')}</p>}
          {status === 'error' && <p role="alert" className="mt-3 text-sm text-accent-200">{formError}</p>}
        </form>
      </div>
    </section>
  );
}