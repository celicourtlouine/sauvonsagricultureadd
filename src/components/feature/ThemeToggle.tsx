import useTheme from '@/hooks/useTheme';
import { useLocale } from '@/hooks/useLocale';

interface Props {
  className?: string;
}

export default function ThemeToggle({ className = '' }: Props) {
  const { isDark, toggleTheme } = useTheme();
  const { t } = useLocale();
  const label = isDark ? t('header.theme.light') : t('header.theme.dark');

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      aria-pressed={isDark}
      title={label}
      className={`w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center rounded-full border border-background-300 text-foreground-700 hover:bg-background-100 hover:text-accent-600 hover:border-background-400 transition-colors cursor-pointer text-[15px] sm:text-base shrink-0 ${className}`}
    >
      <i className={isDark ? 'ri-sun-line' : 'ri-moon-line'} />
    </button>
  );
}