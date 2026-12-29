import { useState, type FormEvent } from 'react';
import Header from '@/components/feature/Header';
import Footer from '@/components/feature/Footer';
import PageTitleBand from '@/components/feature/PageTitleBand';
import { useLocale } from '@/hooks/useLocale';

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const inputClass = 'w-full box-border rounded-md border border-background-300 bg-background-50 px-3.5 py-2.5 text-sm text-foreground-950 outline-none focus:border-primary-600 focus:ring-1 focus:ring-primary-700';
const labelClass = 'mb-1.5 block font-label text-[10px] font-extrabold uppercase tracking-[0.14em] text-foreground-600';

export default function SubmitArticlePage() {
  const { t } = useLocale();
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [error, setError] = useState('');

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const file = data.get('file');
    setError('');
    if (!(file instanceof File) || file.size === 0 || file.size > MAX_FILE_SIZE) {
      setError(t('submitArticle.fileSize'));
      setStatus('error');
      return;
    }
    if (!/\.(pdf|docx)$/i.test(file.name)) {
      setError(t('submitArticle.fileType'));
      setStatus('error');
      return;
    }
    setStatus('loading');
    try {
      const response = await fetch('/api/article-submissions', { method: 'POST', body: data });
      const result: unknown = await response.json();
      if (response.ok && result !== null && typeof result === 'object' && 'success' in result && result.success === true) {
        form.reset();
        setStatus('success');
        return;
      }
      const code = result !== null && typeof result === 'object' && 'code' in result ? result.code : '';
      setError(code === 'FILE_SIZE' ? t('submitArticle.fileSize')
        : code === 'FILE_TYPE' ? t('submitArticle.fileType')
          : code === 'RATE_LIMIT' ? t('submitArticle.rateLimit')
            : code === 'INVALID' ? t('submitArticle.invalid') : t('submitArticle.error'));
      setStatus('error');
    } catch {
      setError(t('submitArticle.error'));
      setStatus('error');
    }
  };

  return (
    <div className="min-h-screen bg-background-50 text-foreground-950">
      <Header />
      <main>
        <PageTitleBand label={t('footer.submitArticle')} />
        <section className="site-gutter px-4 pb-14 pt-8 md:px-8 md:pb-20 md:pt-10">
          <div className="mx-auto w-full max-w-2xl">
            <p className="mb-5 text-sm leading-relaxed text-foreground-700">{t('submitArticle.intro')}</p>
            <form onSubmit={submit} className="box-border w-full space-y-4 border border-background-200 bg-background-50 p-5 md:p-6">
              <input type="text" name="company_alt" className="nl-extra-field" tabIndex={-1}
                autoComplete="off" aria-hidden="true" readOnly onFocus={(event) => event.currentTarget.removeAttribute('readonly')} />
              <div>
                <label htmlFor="submission-name" className={labelClass}>{t('submitArticle.name')}</label>
                <input id="submission-name" name="name" autoComplete="name" required maxLength={120} className={inputClass} />
              </div>
              <div>
                <label htmlFor="submission-email" className={labelClass}>{t('submitArticle.email')}</label>
                <input id="submission-email" name="email" type="email" autoComplete="email" required maxLength={254} className={inputClass} />
              </div>
              <div>
                <label htmlFor="submission-bio" className={labelClass}>{t('submitArticle.bio')}</label>
                <textarea id="submission-bio" name="bio" required rows={4} maxLength={1000} className={`${inputClass} resize-y`} />
              </div>
              <div>
                <label htmlFor="submission-title" className={labelClass}>{t('submitArticle.title')}</label>
                <input id="submission-title" name="title" required maxLength={200} className={inputClass} />
              </div>
              <div>
                <label htmlFor="submission-file" className={labelClass}>{t('submitArticle.file')}</label>
                <input id="submission-file" name="file" type="file" required
                  accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  aria-describedby="submission-file-hint" className={inputClass} />
                <p id="submission-file-hint" className="mt-1 text-xs text-foreground-600">{t('submitArticle.fileHint')}</p>
              </div>
              <div className="flex justify-end">
                <button type="submit" disabled={status === 'loading'}
                  className="rounded-full bg-accent-500 px-6 py-2.5 font-label text-[11px] font-extrabold uppercase tracking-[0.14em] text-white hover:bg-accent-400 disabled:opacity-60">
                  {status === 'loading' ? t('submitArticle.sending') : t('submitArticle.submit')}
                </button>
              </div>
              {status === 'success' && <p role="status" className="text-sm font-semibold text-primary-700">{t('submitArticle.success')}</p>}
              {status === 'error' && <p role="alert" className="text-sm text-accent-800">{error}</p>}
            </form>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
