import { useState, type FormEvent } from 'react';
import { useLocale } from '@/hooks/useLocale';
import { CONTACT_FORM_URL } from '@/lib/platformServices';

const FORM_URL = CONTACT_FORM_URL;

export default function ContactForm() {
  const { t } = useLocale();
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [formError, setFormError] = useState('');

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const trap = String(data.get('company_alt') || '').trim();
    if (trap) {
      setStatus('success');
      return;
    }
    data.delete('company_alt');

    const name = String(data.get('name') || '').trim();
    const email = String(data.get('email') || '').trim();
    const subject = String(data.get('subject') || '').trim();
    const message = String(data.get('message') || '').trim();

    if (!name || !subject || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setFormError(t('contactPage.form.error'));
      setStatus('error');
      return;
    }

    setStatus('loading');
    setFormError('');

    try {
      const params = new URLSearchParams();
      data.forEach((value, key) => params.append(key, String(value)));
      const response = await fetch(FORM_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: params.toString(),
      });
      const responseText = await response.text();
      let parsed: { code?: string; message?: string; meta?: { message?: string; detail?: string } } | null = null;
      try {
        parsed = JSON.parse(responseText);
      } catch {
        parsed = null;
      }
      const serverMsg = parsed?.meta?.message || parsed?.message || parsed?.meta?.detail || responseText;
      if (response.ok && parsed?.code === 'OK' && !/spam/i.test(serverMsg || '')) {
        setStatus('success');
        form.reset();
      } else {
        setFormError(serverMsg || t('contactPage.form.error'));
        setStatus('error');
      }
    } catch {
      setFormError(t('contactPage.form.error'));
      setStatus('error');
    }
  };

  const inputClass =
    'w-full box-border px-3.5 py-2.5 rounded-md border border-background-300 bg-background-50 text-sm text-foreground-950 outline-none focus:border-primary-600 focus:ring-1 focus:ring-primary-700';
  const labelClass =
    'block mb-1.5 font-label text-[10px] font-extrabold uppercase tracking-[0.14em] text-foreground-600';

  return (
    <form
      id="contact-form"
      data-readdy-form
      onSubmit={handleSubmit}
      className="w-full border border-background-200 bg-background-50 p-5 md:p-6 box-border"
    >
      <input
        type="text"
        name="company_alt"
        className="nl-extra-field"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        readOnly
        onFocus={(event) => event.currentTarget.removeAttribute('readonly')}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="min-w-0">
          <label className={labelClass} htmlFor="contact-name">
            {t('contactPage.form.name')}
          </label>
          <input id="contact-name" type="text" name="name" required className={inputClass} />
        </div>
        <div className="min-w-0">
          <label className={labelClass} htmlFor="contact-email">
            {t('contactPage.form.email')}
          </label>
          <input id="contact-email" type="email" name="email" required className={inputClass} />
        </div>
      </div>

      <div className="mt-4 min-w-0">
        <label className={labelClass} htmlFor="contact-subject">
          {t('contactPage.form.subject')}
        </label>
        <input id="contact-subject" type="text" name="subject" required className={inputClass} />
      </div>

      <div className="mt-4 min-w-0">
        <label className={labelClass} htmlFor="contact-message">
          {t('contactPage.form.message')}
        </label>
        <textarea
          id="contact-message"
          name="message"
          required
          rows={6}
          maxLength={500}
          placeholder={t('contactPage.form.placeholderMessage')}
          className={`${inputClass} resize-none`}
        />
      </div>

      <div className="mt-5 flex justify-end">
        <button
          type="submit"
          disabled={status === 'loading'}
          className="w-full sm:w-auto whitespace-nowrap px-6 py-2.5 rounded-full bg-accent-500 text-white font-label text-[11px] font-extrabold uppercase tracking-[0.14em] hover:bg-accent-400 transition-colors cursor-pointer disabled:opacity-60"
        >
          {status === 'loading' ? t('contactPage.form.sending') : t('contactPage.form.submit')}
        </button>
      </div>

      {status === 'success' && (
        <p className="mt-3 text-sm font-semibold text-primary-700">{t('contactPage.form.success')}</p>
      )}
      {status === 'error' && <p role="alert" className="mt-3 text-sm text-accent-800">{formError}</p>}
    </form>
  );
}