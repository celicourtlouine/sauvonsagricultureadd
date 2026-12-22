import { Link } from 'react-router-dom';
import { useLocale } from '@/hooks/useLocale';
import { EDITOR_PATH } from '@/lib/editorRoute';
import SectionPage from '@/pages/section/SectionPage';

export default function ReportagesPage() {
  const { t } = useLocale();

  return (
    <SectionPage
      titleKey="section.photo.title"
      basePath="/reportages"
      editorEmptyAction={
        <div className="flex justify-center">
          <Link
            to={`${EDITOR_PATH}?section=reportages`}
            className="inline-flex items-center gap-2 whitespace-nowrap bg-primary-500 px-6 py-3 font-label text-[11px] font-extrabold uppercase tracking-[0.18em] text-background-50 hover:bg-primary-600 transition-colors cursor-pointer"
          >
            {t('section.photo.publish')} <i className="ri-arrow-right-line" />
          </Link>
        </div>
      }
    />
  );
}
