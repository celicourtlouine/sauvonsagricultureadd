import { Link, useLocation } from 'react-router-dom';
import { useLocale } from '@/hooks/useLocale';

interface FolderLink {
  labelKey: string;
  to: string;
}

const folders: FolderLink[] = [
  { labelKey: 'chroniquesPage.folderAll', to: '/chroniques' },
  { labelKey: 'chroniquesPage.folderFelix', to: '/chroniques/lettres-de-felix' },
  { labelKey: 'chroniquesPage.folderNutrition', to: '/chroniques/abc-de-la-nutrition-animale' },
];

export default function ChroniqueFolders() {
  const { t } = useLocale();
  const { pathname } = useLocation();

  return (
    <nav aria-label={t('chroniquesPage.folders')} className="site-gutter mt-5 md:mt-6 px-4 md:px-8">
      <div className="flex flex-wrap items-center justify-center gap-2 md:gap-3">
        {folders.map((folder) => {
          const active = pathname.replace(/\/+$/, '') === folder.to;
          return (
            <Link
              key={folder.to}
              to={folder.to}
              aria-current={active ? 'page' : undefined}
              className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full border px-4 py-2 font-label text-[11px] font-extrabold uppercase tracking-[0.16em] transition-colors cursor-pointer ${
                active
                  ? 'border-primary-800 bg-primary-800 text-background-50'
                  : 'border-foreground-950/20 text-foreground-700 hover:border-primary-600 hover:text-primary-700'
              }`}
            >
              <span className="w-4 h-4 flex items-center justify-center text-[13px]">
                <i className={active ? 'ri-folder-4-fill' : 'ri-folder-4-line'} aria-hidden="true" />
              </span>
              {t(folder.labelKey)}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}