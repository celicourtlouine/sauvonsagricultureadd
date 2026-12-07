import { useReadingProgress } from '@/hooks/useReadingProgress';
import { useLocale } from '@/hooks/useLocale';

export default function BackToTopButton({ threshold = 80 }: { threshold?: number }) {
  const progress = useReadingProgress();
  const { t } = useLocale();
  const visible = progress >= threshold;

  return (
    <button
      type="button"
      aria-label={t('article.backToTop')}
      title={t('article.backToTop')}
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      className={`group fixed bottom-5 right-5 md:bottom-8 md:right-8 z-40 w-12 h-12 md:w-14 md:h-14 rounded-full cursor-pointer transition-all duration-300 ${
        visible ? 'opacity-100 translate-y-0 pointer-events-auto' : 'opacity-0 translate-y-4 pointer-events-none'
      }`}
    >
      <span
        aria-hidden="true"
        className="absolute inset-0 rounded-full shadow-[0_8px_24px_rgba(0,0,0,0.18)] translate-y-px transition-transform duration-300 group-hover:-translate-y-0.5"
        style={{
          background: `conic-gradient(oklch(var(--accent-500)) ${progress}%, oklch(var(--background-200)) ${progress}%)`,
        }}
      />
      <span
        aria-hidden="true"
        className="absolute inset-[3px] rounded-full bg-background-50 border border-foreground-950/10 flex items-center justify-center text-foreground-900 transition-colors duration-300 group-hover:bg-primary-800 group-hover:border-primary-800 group-hover:text-background-50"
      >
        <i className="ri-arrow-up-line text-lg md:text-xl" />
      </span>
    </button>
  );
}