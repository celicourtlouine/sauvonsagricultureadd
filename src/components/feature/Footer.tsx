import { Link } from 'react-router-dom';
import { useLocale } from '@/hooks/useLocale';
import { socialLinks } from '@/mocks/socialLinks';

interface FooterLink {
  label: string;
  to: string;
}

interface FooterColumn {
  title: string;
  links: FooterLink[];
}

export default function Footer() {
  const { t } = useLocale();

  const sectionsColumn: FooterColumn = {
    title: t('footer.sections'),
    links: [
      { label: t('nav.news'), to: '/actualites' },
      { label: t('nav.interviews'), to: '/entretiens' },
      { label: t('nav.explainers'), to: '/explicatifs' },
      { label: t('nav.portraits'), to: '/portraits' },
    ],
  };

  const chroniquesColumn: FooterColumn = {
    title: t('nav.columns'),
    links: [
      { label: t('footer.felixLetters'), to: '/chroniques/lettres-de-felix' },
      { label: t('footer.nutritionLetters'), to: '/chroniques/abc-de-la-nutrition-animale' },
    ],
  };

  const mediaColumn: FooterColumn = {
    title: t('footer.media'),
    links: [
      { label: t('nav.about'), to: '/a-propos' },
      { label: t('nav.partners'), to: '/partenaires' },
      { label: t('nav.products'), to: '/nos-produits' },
    ],
  };

  const columns: FooterColumn[] = [sectionsColumn, chroniquesColumn, mediaColumn];

  return (
    <footer className="relative bg-foreground-950 text-background-200 dark:bg-background-100 dark:text-foreground-600">
      <div className="h-[2px] w-full bg-accent-500/70" aria-hidden="true" />

      <div className="site-gutter px-4 md:px-8 pt-9 md:pt-10 pb-7">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-y-8 sm:gap-y-0 sm:divide-x divide-foreground-800/80 dark:divide-background-300">
          {columns.map((c) => (
            <div key={c.title} className="flex flex-col items-center text-center px-4 md:px-6">
              <h4 className="font-label text-[11px] uppercase tracking-[0.22em] text-accent-500 font-bold">
                {c.title}
              </h4>
              <span className="mt-2.5 mb-3.5 h-[2px] w-7 rounded-full bg-accent-500/60" aria-hidden="true" />
              <ul className="space-y-2 text-sm">
                {c.links.map((l) => (
                  <li key={l.label}>
                    <Link
                      to={l.to}
                      className="inline-block text-background-300 dark:text-foreground-700 hover:text-accent-500 dark:hover:text-accent-500 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

      </div>

      <div className="border-t border-foreground-800 dark:border-background-300">
        <div className="site-gutter px-4 md:px-8 pt-4 pb-2 flex justify-center flex-wrap gap-3">
          {socialLinks.map((s) => (
            <a
              key={s.key}
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={s.label}
              title={s.label}
              className="w-9 h-9 rounded-full border border-foreground-700 dark:border-background-400 flex items-center justify-center text-sm text-background-300 dark:text-foreground-700 hover:bg-accent-500 hover:text-foreground-950 dark:hover:text-background-50 hover:border-accent-500 cursor-pointer transition-colors"
            >
              <i className={s.icon} />
            </a>
          ))}
        </div>

        <div className="site-gutter px-4 md:px-8 pt-2 pb-6 flex flex-col items-center justify-center text-center gap-1 text-xs text-background-500 dark:text-foreground-600 select-none">
          <span className="cursor-default">{t('footer.rights')}</span>
          <span className="cursor-default">{t('footer.rightsReserved')}</span>
        </div>
      </div>
    </footer>
  );
}