import { useState, type FormEvent } from 'react';
import { useLocale } from '@/hooks/useLocale';

export default function PartnerForm() {
  const { t } = useLocale();
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [formError, setFormError] = useState('');

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const trap = String(data.get('company_alt') || '').trim();
    if (trap) {
      setFormError(t('partnersPage.form.error'));
      setStatus('error');
      return;
    }

    const email = String(data.get('email') || '').trim();
    const organisation = String(data.get('organisation') || '').trim();
    const contact = String(data.get('contact') || '').trim();
    const message = String(data.get('message') || '').trim();

    if (!organisation || !contact || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setFormError(t('partnersPage.form.error'));
      setStatus('error');
      return;
    }

    setStatus('loading');
    setFormError('');

    try {
      const response = await fetch('/api/partnership', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(data)),
      });
      const result: unknown = await response.json();
      if (response.ok && result !== null && typeof result === 'object' && 'success' in result && result.success === true) {
        setStatus('success');
        form.reset();
      } else {
        setFormError(t('partnersPage.form.error'));
        setStatus('error');
      }
    } catch {
      setFormError(t('partnersPage.form.error'));
      setStatus('error');
    }
  };

  const inputClass =
    'w-full box-border px-3.5 py-2.5 rounded-md border border-background-300 bg-background-50 text-sm text-foreground-950 outline-none focus:border-primary-600 focus:ring-1 focus:ring-primary-700';
  const labelClass = 'block mb-1.5 font-label text-[10px] font-extrabold uppercase tracking-[0.14em] text-foreground-600';

  return (
    <form
      id="partner-form"
      onSubmit={handleSubmit}
      className="w-full bg-background-50 border border-background-200 p-5 md:p-6 box-border"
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
          <label className={labelClass} htmlFor="partner-organisation">
            {t('partnersPage.form.org')}
          </label>
          <input id="partner-organisation" type="text" name="organisation" required className={inputClass} />
        </div>
        <div className="min-w-0">
          <label className={labelClass} htmlFor="partner-contact">
            {t('partnersPage.form.contact')}
          </label>
          <input id="partner-contact" type="text" name="contact" required className={inputClass} />
        </div>
        <div className="min-w-0">
          <label className={labelClass} htmlFor="partner-email">
            {t('partnersPage.form.email')}
          </label>
          <input id="partner-email" type="email" name="email" required className={inputClass} />
        </div>
        <div className="min-w-0">
          <label className={labelClass} htmlFor="partner-type">
            {t('partnersPage.form.type')}
          </label>
          <select id="partner-type" name="organisation_type" defaultValue="institution" className={inputClass}>
            <option value="institution">{t('partnersPage.form.typeInstitution')}</option>
            <option value="media">{t('partnersPage.form.typeMedia')}</option>
            <option value="company">{t('partnersPage.form.typeCompany')}</option>
            <option value="other">{t('partnersPage.form.typeOther')}</option>
          </select>
        </div>
      </div>

      <div className="mt-4 min-w-0">
        <label className={labelClass} htmlFor="partner-subject">
          {t('partnersPage.form.subject')}
        </label>
        <input id="partner-subject" type="text" name="subject" required className={inputClass} />
      </div>

      <div className="mt-4 min-w-0">
        <label className={labelClass} htmlFor="partner-message">
          {t('partnersPage.form.message')}
        </label>
        <textarea
          id="partner-message"
          name="message"
          required
          rows={5}
          maxLength={500}
          placeholder={t('partnersPage.form.placeholderMessage')}
          className={`${inputClass} resize-none`}
        />
      </div>

      <div className="mt-5 flex justify-end">
        <button
          type="submit"
          disabled={status === 'loading'}
          className="w-full sm:w-auto whitespace-nowrap px-6 py-2.5 rounded-full bg-accent-500 text-white font-label text-[11px] font-extrabold uppercase tracking-[0.14em] hover:bg-accent-400 transition-colors cursor-pointer disabled:opacity-60"
        >
          {status === 'loading' ? t('partnersPage.form.sending') : t('partnersPage.form.submit')}
        </button>
      </div>

      {status === 'success' && (
        <p className="mt-3 text-sm font-semibold text-primary-700">{t('partnersPage.form.success')}</p>
      )}
      {status === 'error' && <p role="alert" className="mt-3 text-sm text-accent-800">{formError}</p>}
    </form>
  );
}