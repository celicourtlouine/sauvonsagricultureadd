import { Link } from 'react-router-dom';
import SectionHeading from '@/components/base/SectionHeading';
import FeedEmptyState from '@/components/feature/FeedEmptyState';
import SectionGridCard from '@/components/feature/SectionGridCard';
import { useLocale } from '@/hooks/useLocale';
import { useIsEditor } from '@/hooks/useIsEditor';
import { EDITOR_PATH } from '@/lib/editorRoute';
import type { SectionArticle } from '@/types/section';

const MAX_REPORTS = 5;

type Props = { articles: SectionArticle[]; loading: boolean; hasFeatured: boolean };

export default function PhotoReport({ articles, loading, hasFeatured }: Props) {
  const { t, tr } = useLocale();
  const isEditor = useIsEditor();
  const reports = articles.slice(0, MAX_REPORTS);

  return (
    <section className="site-gutter px-4 md:px-8 pt-6 md:pt-8 pb-2 md:pb-4">
      <SectionHeading title={t('section.photo.title')} to="/reportages" uppercase />

      {loading && reports.length === 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 md:gap-x-8 gap-y-6">
          {[0, 1, 2].map((slot) => (
            <div key={slot} className="h-[320px] bg-background-100 animate-pulse" />
          ))}
        </div>
      ) : reports.length === 0 ? (
        <div className="space-y-5">
          <FeedEmptyState
            title={hasFeatured ? t('feed.empty.alreadyFeatured') : isEditor ? t('feed.empty.reportages') : t('feed.public.reportages')}
            hint={hasFeatured ? t('feed.empty.alreadyFeaturedHint') : isEditor ? t('feed.empty.reportagesHint') : t('feed.public.hint')}
            icon="ri-image-2-line"
          />
          {isEditor && (
            <div className="flex justify-center">
              <Link
                to={`${EDITOR_PATH}?section=reportages`}
                className="inline-flex items-center gap-2 whitespace-nowrap bg-primary-500 px-6 py-3 font-label text-[11px] font-extrabold uppercase tracking-[0.18em] text-background-50 hover:bg-primary-600 transition-colors cursor-pointer"
              >
                {t('section.photo.publish')} <i className="ri-arrow-right-line" />
              </Link>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 md:gap-x-8 gap-y-6">
          {reports.map((report) => (
            <SectionGridCard
              key={report.slug}
              image={report.image}
              title={tr(report.title)}
              excerpt={tr(report.excerpt)}
              date={tr(report.date)}
              readTime={report.readTime}
              readMoreLabel={t('sectionPage.readMore')}
              to={`/reportages/${report.slug}`}
            />
          ))}
        </div>
      )}
    </section>
  );
}
