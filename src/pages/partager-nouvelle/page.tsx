import { useState, type FormEvent } from 'react';
import Header from '@/components/feature/Header';
import Footer from '@/components/feature/Footer';
import PageTitleBand from '@/components/feature/PageTitleBand';
import { useLocale } from '@/hooks/useLocale';

const inputClass = 'w-full box-border px-3.5 py-2.5 rounded-md border border-background-300 bg-background-50 text-sm text-foreground-950 outline-none focus:border-primary-600 focus:ring-1 focus:ring-primary-700';
const labelClass = 'block mb-1.5 font-label text-[10px] font-extrabold uppercase tracking-[0.14em] text-foreground-600';

export default function ShareStoryPage() {
  const { t } = useLocale();
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [error, setError] = useState('');

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setStatus('loading');
    setError('');
    try {
      const response = await fetch('/api/news-tips', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(data)),
      });
      const result: unknown = await response.json();
      if (response.ok && result !== null && typeof result === 'object' && 'success' in result && result.success === true) {
        form.reset();
        setStatus('success');
      } else {
        setError(response.status === 429 ? t('shareStory.rateLimit') : t('shareStory.error'));
        setStatus('error');
      }
    } catch {
      setError(t('shareStory.error'));
      setStatus('error');
    }
  };

  return (
    <div className="min-h-screen bg-background-50 text-foreground-950">
      <Header />
      <main>
        <PageTitleBand label={t('footer.shareStory')} />
        <section className="site-gutter px-4 pb-14 pt-8 md:px-8 md:pb-20 md:pt-10">
          <div className="mx-auto w-full max-w-2xl">
            <p className="mb-5 text-sm leading-relaxed text-foreground-700">{t('shareStory.intro')}</p>
            <form onSubmit={handleSubmit} className="w-full bg-background-50 border border-background-200 p-5 md:p-6 box-border">
              <input type="text" name="company_alt" className="nl-extra-field" tabIndex={-1}
                autoComplete="off" aria-hidden="true" readOnly onFocus={(event) => event.currentTarget.removeAttribute('readonly')} />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="min-w-0">
                  <label htmlFor="story-name" className={labelClass}>{t('shareStory.name')}</label>
                  <input id="story-name" name="name" autoComplete="name" required maxLength={200} className={inputClass} />
                </div>
                <div className="min-w-0">
                  <label htmlFor="story-email" className={labelClass}>{t('shareStory.email')}</label>
                  <input id="story-email" name="email" type="email" autoComplete="email" required maxLength={254} className={inputClass} />
                </div>
              </div>
              <div className="mt-4 min-w-0">
                <label htmlFor="story-subject" className={labelClass}>{t('shareStory.subject')}</label>
                <input id="story-subject" name="subject" required maxLength={200} className={inputClass} />
              </div>
              <div className="mt-4 min-w-0">
                <label htmlFor="story-message" className={labelClass}>{t('shareStory.message')}</label>
                <textarea id="story-message" name="message" required rows={5} maxLength={500}
                  aria-describedby="story-message-hint" className={`${inputClass} resize-y`} />
                <p id="story-message-hint" className="mt-1 text-xs text-foreground-600">{t('shareStory.messageHint')}</p>
              </div>
              <div className="mt-5 flex justify-end">
                <button type="submit" disabled={status === 'loading'}
                  className="w-full sm:w-auto whitespace-nowrap px-6 py-2.5 rounded-full bg-accent-500 text-white font-label text-[11px] font-extrabold uppercase tracking-[0.14em] hover:bg-accent-400 transition-colors cursor-pointer disabled:opacity-60">
                  {status === 'loading' ? t('shareStory.sending') : t('shareStory.submit')}
                </button>
              </div>
              {status === 'success' && <p role="status" className="mt-3 text-sm font-semibold text-primary-700">{t('shareStory.success')}</p>}
              {status === 'error' && <p role="alert" className="mt-3 text-sm text-accent-800">{error}</p>}
            </form>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
