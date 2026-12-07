import { Link } from 'react-router-dom';
import SectionHeading from '@/components/base/SectionHeading';
import { useLocale } from '@/hooks/useLocale';
import { productions } from '@/mocks/home';

export default function ProductionsSection() {
  const { t, tr } = useLocale();

  return (
    <section className="px-4 md:px-8 py-12 md:py-16">
      <SectionHeading title={t('section.productions.title')} kicker={t('section.productions.kicker')} to="/productions" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6">
        {productions.map((p) => (
          <Link key={p.slug} to="/productions" className="group relative h-[440px] md:h-[500px] overflow-hidden cursor-pointer">
            <img src={p.image} alt={tr(p.title)} title={tr(p.title)} className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700" />
            <div className="absolute inset-0 bg-gradient-to-t from-foreground-950 via-foreground-950/40 to-transparent dark:from-background-50 dark:via-background-50/60" />
            <div className="absolute bottom-0 p-6 md:p-7">
              <span className="font-label text-[11px] uppercase tracking-[0.2em] font-bold text-accent-400">{tr(p.type)}</span>
              <h3 className="mt-2 font-heading font-extrabold text-3xl text-background-50 dark:text-background-950">{tr(p.title)}</h3>
              <p className="mt-2 text-sm text-background-200 dark:text-background-800 leading-relaxed">{tr(p.text)}</p>
              <span className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-background-50 dark:text-background-950 border-b-2 border-accent-500 pb-0.5">
                {t('section.productions.discover')} <i className="ri-arrow-right-line" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}