import { useEffect, useRef, useState } from 'react';
import { useLocale, type Lang } from '@/hooks/useLocale';

const langs: { code: Lang; label: string; short: string }[] = [
  { code: 'fr', label: 'Français', short: 'FR' },
  { code: 'en', label: 'English', short: 'EN' },
];

interface Props {
  className?: string;
  align?: 'left' | 'right';
}

export default function LanguageSwitch({ className = '', align = 'right' }: Props) {
  const { t, lang, setLang } = useLocale();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  const current = langs.find((item) => item.code === lang) ?? langs[0];
  const currentLabel = lang === 'en' ? 'English' : 'Français';

  return (
    <div ref={wrapRef} className={`relative shrink-0 font-label ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={t('header.language')}
        title={currentLabel}
        className="flex items-center justify-center gap-0.5 h-8 sm:h-9 pl-2 pr-1 rounded-full border border-background-300 text-foreground-600 hover:text-primary-700 hover:border-background-400 hover:bg-background-100 transition-colors cursor-pointer"
      >
        <span className="text-[10px] font-extrabold uppercase tracking-[0.12em] leading-none">{current.short}</span>
        <i className={`ri-arrow-down-s-line text-[13px] leading-none transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <ul
          role="listbox"
          aria-label={t('header.language')}
          className={`absolute top-full mt-1.5 z-50 w-32 overflow-hidden rounded-md border border-background-200 bg-background-50 shadow-xl py-1 ${
            align === 'right' ? 'right-0' : 'left-0'
          }`}
        >
          {langs.map((item) => {
            const active = item.code === lang;
            return (
              <li key={item.code} role="option" aria-selected={active}>
                <button
                  type="button"
                  onClick={() => {
                    setLang(item.code);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between gap-2 px-2.5 py-2 text-[11px] font-bold uppercase tracking-[0.1em] transition-colors cursor-pointer ${
                    active
                      ? 'bg-primary-700 text-background-50'
                      : 'text-foreground-700 hover:bg-background-100 hover:text-primary-700'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span className="tabular-nums">{item.short}</span>
                    <span className="text-[10px] font-semibold normal-case tracking-normal opacity-80">{item.label}</span>
                  </span>
                  {active && <i className="ri-check-line text-[13px] leading-none" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}