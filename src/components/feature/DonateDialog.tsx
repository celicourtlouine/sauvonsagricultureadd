import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLocale } from '@/hooks/useLocale';

type Props = {
  open: boolean;
  onClose: () => void;
};

const PRESET_AMOUNTS = [250, 500, 1000, 2500, 5000];
const MONCASH_NUMBER = '509 3807 7317';
const MONCASH_LOCAL = '3807 7317';
const MONCASH_USSD = 'tel:*202%23';

export default function DonateDialog({ open, onClose }: Props) {
  const { t, lang } = useLocale();
  const [amount, setAmount] = useState(1000);
  const [custom, setCustom] = useState('');
  const [copied, setCopied] = useState('');
  const [sent, setSent] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const backRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) {
      setSent(false);
      setCopied('');
      setShowPayment(false);
      return;
    }
    const dialog = dialogRef.current;
    if (!dialog) return;
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog.showModal();
    return () => {
      if (dialog.open) dialog.close();
      document.body.style.overflow = previousOverflow;
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) previousFocus.focus();
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    if (showPayment && !sent) backRef.current?.focus();
    else headingRef.current?.focus();
  }, [open, showPayment, sent]);

  if (!open) return null;

  const format = (value: number) =>
    new Intl.NumberFormat(lang === 'en' ? 'en-US' : 'fr-FR').format(value);

  const effectiveAmount = custom.trim() ? Number(custom) : amount;
  const validAmount = Number.isFinite(effectiveAmount) && effectiveAmount > 0;

  const copy = async (value: string, key: string) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(value);
      } else {
        const field = document.createElement('textarea');
        field.value = value;
        field.setAttribute('readonly', 'readonly');
        document.body.appendChild(field);
        field.select();
        document.execCommand('copy');
        document.body.removeChild(field);
      }
      setCopied(key);
      window.setTimeout(() => setCopied(''), 2200);
    } catch {
      setCopied('');
    }
  };

  const chooseAmount = (value: number) => {
    setAmount(value);
    setCustom('');
    setSent(false);
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="donate-dialog-title"
      aria-describedby="donate-dialog-intro"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.preventDefault();
          onClose();
        }
      }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
      className="donate-dialog m-auto w-[calc(100%-2rem)] max-w-lg max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-3xl border border-background-200 bg-background-50 p-0 text-foreground-950 shadow-2xl backdrop:bg-black/60 backdrop:backdrop-blur-sm"
    >
      <div
        className="relative p-6 sm:p-8"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={t('footer.donate.close')}
          className="absolute top-4 right-4 w-10 h-10 flex items-center justify-center rounded-full bg-background-100 text-foreground-700 hover:bg-background-200 cursor-pointer transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-700"
        >
          <i className="ri-close-line text-lg" />
        </button>

        <span className="inline-flex items-center gap-2 rounded-full bg-primary-50 px-3 py-1.5 font-label text-[11px] uppercase tracking-[0.18em] font-extrabold text-primary-700">
          <i className="ri-heart-3-line text-sm" aria-hidden="true" />
          {t('footer.donate.kicker')}
        </span>
        <h2 ref={headingRef} id="donate-dialog-title" tabIndex={-1} className="mt-2 font-heading font-bold text-2xl md:text-3xl leading-snug pr-8 focus:outline-none">
          {t('footer.donate.title')}
        </h2>
        <p id="donate-dialog-intro" className="mt-3 text-sm leading-relaxed text-foreground-700">{t('footer.donate.intro')}</p>

        {sent ? (
          <div className="mt-6 rounded-md border border-primary-700 bg-primary-50 p-5">
            <span className="w-11 h-11 rounded-full bg-background-50 text-primary-700 flex items-center justify-center text-xl">
              <i className="ri-heart-3-line" />
            </span>
            <p className="mt-3 font-heading font-bold text-lg leading-snug text-primary-900">
              {t('footer.donate.thanks')}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-foreground-700">{t('footer.donate.thanksHint')}</p>
            <div className="mt-4 flex flex-col sm:flex-row gap-3">
              <Link
                to="/a-propos"
                onClick={onClose}
                className="inline-flex items-center justify-center gap-2 whitespace-nowrap px-5 py-3 rounded-full bg-primary-700 text-background-50 font-bold text-sm hover:bg-primary-800 cursor-pointer transition-colors"
              >
                {t('footer.donate.contact')} <i className="ri-arrow-right-line" />
              </Link>
              <button
                type="button"
                onClick={() => { setSent(false); setShowPayment(false); }}
                className="inline-flex items-center justify-center gap-2 whitespace-nowrap px-5 py-3 rounded-full border border-foreground-950/20 font-bold text-sm hover:border-primary-700 hover:text-primary-700 cursor-pointer transition-colors"
              >
                {t('footer.donate.again')}
              </button>
            </div>
          </div>
        ) : !showPayment ? (
          <>
            <div className="mt-6">
              <p className="font-label text-[10px] font-extrabold uppercase tracking-[0.16em] text-foreground-600">
                {t('footer.donate.chooseAmount')}
              </p>
              <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-2">
                {PRESET_AMOUNTS.map((value) => {
                  const active = !custom.trim() && amount === value;
                  return (
                    <button
                      key={value}
                      type="button"
                      onClick={() => chooseAmount(value)}
                      aria-pressed={active}
                      className={`whitespace-nowrap rounded-xl border px-2 py-3 text-sm font-bold cursor-pointer transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-700 ${
                        active
                          ? 'border-primary-700 bg-primary-700 text-white'
                          : 'border-background-300 bg-background-50 text-foreground-800 hover:border-primary-500'
                      }`}
                    >
                      {format(value)} <span className="text-[11px] font-semibold">HTG</span>
                    </button>
                  );
                })}
              </div>
              <div className="mt-2">
                <label htmlFor="donate-custom" className="sr-only">
                  {t('footer.donate.amountCustom')}
                </label>
                <input
                  id="donate-custom"
                  inputMode="numeric"
                  type="number"
                  min={1}
                  value={custom}
                  onChange={(event) => {
                    setCustom(event.target.value);
                    setSent(false);
                  }}
                  placeholder={t('footer.donate.amountCustom')}
                  className="box-border w-full rounded-xl border border-background-300 bg-background-50 px-4 py-3 text-sm text-foreground-950 placeholder:text-foreground-400 focus:border-primary-600 focus:outline-none focus:ring-2 focus:ring-primary-200"
                />
              </div>
            </div>

            <button
              type="button"
              disabled={!validAmount}
              onClick={() => setShowPayment(true)}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary-700 px-5 py-3.5 text-sm font-bold text-white transition-all duration-200 hover:bg-primary-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <i className="ri-hand-heart-line text-lg" aria-hidden="true" />
              {t('footer.donate.cta')}
              <i className="ri-arrow-right-line" aria-hidden="true" />
            </button>
            <p className="mt-3 text-center text-xs text-foreground-600">{t('footer.donate.manualPayment')}</p>
          </>
        ) : (
          <>
            <button
              ref={backRef}
              type="button"
              onClick={() => setShowPayment(false)}
              className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-primary-700 hover:underline"
            >
              <i className="ri-arrow-left-line" aria-hidden="true" />
              {t('footer.donate.changeAmount')}
            </button>
            <div className="mt-6 rounded-md border border-background-200 bg-background-100 p-4">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <span className="flex items-center gap-2 font-label text-[10px] font-extrabold uppercase tracking-[0.16em] text-primary-700">
                  <span className="w-6 h-6 rounded-full bg-primary-700 text-background-50 flex items-center justify-center">
                    <i className="ri-smartphone-line text-xs" />
                  </span>
                  {t('footer.donate.moncash')}
                </span>
                <span className="whitespace-nowrap text-xs font-semibold text-foreground-600">
                  {validAmount ? `${format(effectiveAmount)} HTG` : t('footer.donate.amount')}
                </span>
              </div>
              <p className="mt-3 font-heading font-extrabold text-xl md:text-2xl tracking-tight break-all">
                {MONCASH_NUMBER}
              </p>
              <p className="mt-1 text-xs text-foreground-600">{t('footer.donate.moncashName')}</p>
              <p className="mt-2 text-[11px] leading-relaxed text-foreground-500">
                {t('footer.donate.moncashLocal')} <strong>{MONCASH_LOCAL}</strong>
              </p>

              <div className="mt-4 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => copy('50938077317', 'number')}
                  className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full bg-primary-700 px-3 py-2.5 text-xs font-bold text-background-50 hover:bg-primary-800 cursor-pointer transition-colors"
                >
                  <i className={copied === 'number' ? 'ri-check-line' : 'ri-file-copy-line'} />
                  {copied === 'number' ? t('footer.donate.copied') : t('footer.donate.copyNumber')}
                </button>
                <button
                  type="button"
                  onClick={() => copy(validAmount ? String(effectiveAmount) : '', 'amount')}
                  disabled={!validAmount}
                  className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full border border-foreground-950/25 px-3 py-2.5 text-xs font-bold hover:border-primary-700 hover:text-primary-700 cursor-pointer transition-colors disabled:opacity-50"
                >
                  <i className={copied === 'amount' ? 'ri-check-line' : 'ri-file-copy-line'} />
                  {copied === 'amount' ? t('footer.donate.copied') : t('footer.donate.copyAmount')}
                </button>
              </div>

              <a
                href={MONCASH_USSD}
                className="mt-2 inline-flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-full bg-accent-500 px-3 py-2.5 text-xs font-extrabold uppercase tracking-[0.1em] text-white hover:bg-accent-400 cursor-pointer transition-colors"
              >
                <i className="ri-phone-line" /> {t('footer.donate.ussd')}
              </a>
            </div>

            <ol className="mt-5 space-y-3">
              {['footer.donate.step1', 'footer.donate.step2', 'footer.donate.step3'].map((key, index) => (
                <li key={key} className="flex items-start gap-3 min-w-0">
                  <span className="w-6 h-6 shrink-0 rounded-full bg-background-200 text-foreground-800 font-label text-[11px] font-extrabold flex items-center justify-center">
                    {index + 1}
                  </span>
                  <p className="text-[13px] leading-relaxed text-foreground-700">{t(key)}</p>
                </li>
              ))}
            </ol>

            <div className="mt-5 rounded-md border border-background-200 p-4">
              <p className="flex items-center gap-2 font-label text-[10px] font-extrabold uppercase tracking-[0.16em] text-foreground-600">
                <i className="ri-bank-line text-sm" /> {t('footer.donate.bank')}
              </p>
              <p className="mt-2 text-[13px] leading-relaxed text-foreground-600">
                {t('footer.donate.transferSoon')}
              </p>
            </div>

            <div className="mt-5 flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={() => setSent(true)}
                className="inline-flex items-center justify-center gap-2 whitespace-nowrap px-5 py-3 rounded-full bg-primary-700 text-background-50 font-bold text-sm hover:bg-primary-800 cursor-pointer transition-colors"
              >
                <i className="ri-check-double-line" /> {t('footer.donate.sent')}
              </button>
              <Link
                to="/a-propos"
                onClick={onClose}
                className="inline-flex items-center justify-center gap-2 whitespace-nowrap px-5 py-3 rounded-full border border-foreground-950/20 font-bold text-sm hover:border-primary-700 hover:text-primary-700 cursor-pointer transition-colors"
              >
                {t('footer.donate.contact')}
              </Link>
            </div>

            <p className="mt-4 text-[11px] leading-relaxed text-foreground-500">{t('footer.donate.hint')}</p>
          </>
        )}
      </div>
    </dialog>
  );
}