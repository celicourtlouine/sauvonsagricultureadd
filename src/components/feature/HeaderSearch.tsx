import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useLocale } from '@/hooks/useLocale';

interface HeaderSearchProps {
  variant?: 'inline' | 'mobile';
  autoFocus?: boolean;
  onSubmitted?: () => void;
}

export default function HeaderSearch({ variant = 'inline', autoFocus = false, onSubmitted }: HeaderSearchProps) {
  const { t } = useLocale();
  const navigate = useNavigate();
  const location = useLocation();
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [term, setTerm] = useState('');
  const [open, setOpen] = useState(false);

  const isMobile = variant === 'mobile';

  useEffect(() => {
    if (autoFocus || open) inputRef.current?.focus();
  }, [autoFocus, open]);

  useEffect(() => {
    if (isMobile || !open) return undefined;

    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        setTerm('');
        inputRef.current?.blur();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isMobile, open]);

  useEffect(() => {
    if (isMobile) return;
    setOpen(false);
    setTerm('');
  }, [location.pathname, isMobile]);

  const closeInline = () => {
    setOpen(false);
    setTerm('');
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = term.trim();
    if (!value) {
      inputRef.current?.focus();
      return;
    }
    navigate(`/recherche?q=${encodeURIComponent(value)}`);
    onSubmitted?.();
    if (!isMobile) closeInline();
  };

  if (!isMobile && !open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={t('header.search')}
        title={t('header.search')}
        aria-expanded={false}
        className="w-9 h-9 flex items-center justify-center rounded-full text-foreground-700 hover:bg-background-100 cursor-pointer text-lg transition-colors"
      >
        <i className="ri-search-line" />
      </button>
    );
  }

  return (
    <div ref={containerRef} className={isMobile ? 'w-full' : 'shrink-0'}>
      <form
        onSubmit={handleSubmit}
        role="search"
        aria-expanded
        className={`flex items-center gap-2 rounded-full border border-background-300 bg-background-100/70 pl-3 pr-1 focus-within:border-primary-500 focus-within:bg-background-50 transition-colors ${
          isMobile ? 'w-full h-11' : 'w-40 xl:w-52 h-9'
        }`}
      >
        <span className="w-4 h-4 flex items-center justify-center text-foreground-400 shrink-0">
          <i className="ri-search-line text-[15px]" />
        </span>
        <input
          ref={inputRef}
          type="search"
          name="q"
          value={term}
          onChange={(event) => setTerm(event.target.value)}
          placeholder={t('search.placeholderShort')}
          aria-label={t('search.placeholderShort')}
          className={`flex-1 min-w-0 border-0 bg-transparent text-foreground-950 placeholder:text-foreground-400 outline-none ${
            isMobile ? 'text-sm' : 'text-[12px]'
          }`}
        />
        <button
          type="submit"
          aria-label={t('search.submit')}
          title={t('search.submit')}
          className={`flex items-center justify-center rounded-full bg-primary-700 text-background-50 hover:bg-primary-800 cursor-pointer shrink-0 transition-colors ${
            isMobile ? 'w-8 h-8' : 'w-7 h-7'
          }`}
        >
          <i className="ri-arrow-right-line text-sm" />
        </button>
        {!isMobile && (
          <button
            type="button"
            onClick={closeInline}
            aria-label={t('videosPage.close')}
            title={t('videosPage.close')}
            className="w-7 h-7 flex items-center justify-center rounded-full text-foreground-500 hover:text-primary-700 hover:bg-background-100 cursor-pointer shrink-0 transition-colors"
          >
            <i className="ri-close-line text-sm" />
          </button>
        )}
      </form>
    </div>
  );
}