import { Link } from 'react-router-dom';
import { useLocale } from '@/hooks/useLocale';

interface Props {
  title: string;
  kicker?: string;
  to?: string;
  dark?: boolean;
  uppercase?: boolean;
  barClassName?: string;
  /** Renders the title without the heavy bold weight */
  light?: boolean;
}

export default function SectionHeading({ title, kicker, to, dark = false, uppercase = false, barClassName = 'bg-primary-500', light = false }: Props) {
  const { t } = useLocale();

  return (
    <div className={`pb-3 mb-5 md:mb-6 border-b-2 ${dark ? 'border-b-background-50/20 dark:border-b-background-900/30' : 'border-b-foreground-950'} flex items-end justify-between gap-4`}>
      <div>
        {kicker && <span className="block font-label text-[11px] uppercase tracking-[0.25em] font-bold text-accent-600 mb-1">{kicker}</span>}
        <h2 className={`font-heading ${light ? 'font-normal' : 'font-extrabold'} text-xl md:text-2xl ${uppercase ? 'uppercase tracking-[0.04em]' : 'tracking-tight'} ${dark ? 'text-background-50 dark:text-background-950' : 'text-foreground-950'}`}>
          <span className={`inline-block w-3 h-3 mr-3 align-middle ${barClassName}`} />
          {title}
        </h2>
      </div>
      {to && (
        <Link to={to} className={`whitespace-nowrap font-label text-xs uppercase tracking-widest font-bold flex items-center gap-1 cursor-pointer ${dark ? 'text-accent-400 hover:text-accent-300' : 'text-primary-600 hover:text-primary-800'}`}>
          {t('common.seeAll')} <i className="ri-arrow-right-line" />
        </Link>
      )}
    </div>
  );
}