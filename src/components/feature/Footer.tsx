import { Link } from 'react-router-dom';
import { useLocale } from '@/hooks/useLocale';
import { EDITOR_PATH } from '@/lib/editorRoute';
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

  const legalColumn: FooterColumn = {
    title: t('footer.legal'),
    links: [
      { label: t('footer.terms'), to: '/contact' },
      { label: t('footer.privacy'), to: '/contact' },
      { label: t('footer.deleteAccount'), to: '/contact' },
    ],
  };

  const newsColumn: FooterColumn = {
    title: t('footer.shareNews'),
    links: [
      { label: t('footer.shareStory'), to: '/contact' },
      { label: t('footer.submitArticle'), to: EDITOR_PATH },
      { label: t('footer.editorialStandards'), to: '/contact' },
      { label: t('header.newsletter'), to: '/compte' },
    ],
  };

  const servicesColumn: FooterColumn = {
    title: t('footer.services'),
    links: [
      { label: t('nav.about'), to: '/a-propos' },
      { label: t('nav.products'), to: '/nos-produits' },
      { label: t('nav.partners'), to: '/partenaires' },
      { label: t('footer.careers'), to: '/contact' },
      { label: t('footer.advertising'), to: '/contact' },
    ],
  };

  const columns: FooterColumn[] = [legalColumn, newsColumn, servicesColumn];

  return (
    <footer className="relative bg-foreground-950 text-background-200 dark:bg-background-100 dark:text-foreground-600">
      <div className="h-[2px] w-full bg-accent-500" aria-hidden="true" />

      <div className="site-gutter px-4 md:px-8 pt-9 md:pt-10 pb-7">
        <div className="grid grid-cols-1 gap-y-8 divide-y divide-foreground-800/80 dark:divide-background-300 sm:grid-cols-3 sm:gap-y-0 sm:divide-x sm:divide-y-0">
          {columns.map((c) => (
            <div key={c.title} className="px-4 py-5 first:pt-0 last:pb-0 sm:px-5 sm:py-0 md:px-8">
              <h4 className="text-center font-label text-base font-bold text-accent-500 sm:text-lg">
                {c.title}
              </h4>
              <ul className="mt-5 list-disc space-y-1.5 pl-5 text-sm sm:text-base">
                {c.links.map((l) => (
                  <li key={l.label}>
                    <Link
                      to={l.to}
                      className="text-primary-300 transition-colors hover:text-accent-400 dark:text-primary-700 dark:hover:text-accent-600"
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
              className="w-9 h-9 rounded-full border border-foreground-700 dark:border-background-400 flex items-center justify-center text-sm text-background-300 dark:text-foreground-700 hover:bg-accent-500 hover:text-white hover:border-accent-500 cursor-pointer transition-colors"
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