import SectionHeading from '@/components/base/SectionHeading';
import FeedEmptyState from '@/components/feature/FeedEmptyState';
import SectionGridCard from '@/components/feature/SectionGridCard';
import { useIsEditor } from '@/hooks/useIsEditor';
import { useLocale } from '@/hooks/useLocale';
import { usePublishedArticles } from '@/hooks/usePublishedArticles';

export default function ExplainersSection() {
  const { t, tr } = useLocale();
  const isEditor = useIsEditor();
  const { articles, loading } = usePublishedArticles('explicatifs');

  return (
    <section className="site-gutter px-4 md:px-8 pt-6 md:pt-8 pb-2 md:pb-4">
      <SectionHeading title={t('nav.explainers')} to="/explicatifs" uppercase />

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 md:gap-x-8 gap-y-6">
          {[0, 1, 2].map((slot) => (
            <div key={slot} className="h-[320px] bg-background-100 animate-pulse" />
          ))}
        </div>
      ) : articles.length === 0 ? (
        <FeedEmptyState
          title={isEditor ? t('feed.empty.section') : t('feed.public.section')}
          hint={isEditor ? t('feed.empty.sectionHint') : t('feed.public.hint')}
          icon="ri-lightbulb-line"
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 md:gap-x-8 gap-y-6">
          {articles.slice(0, 3).map((article) => (
            <SectionGridCard
              key={article.slug}
              image={article.image}
              title={tr(article.title)}
              excerpt={tr(article.excerpt)}
              date={tr(article.date)}
              readTime={article.readTime}
              readMoreLabel={t('sectionPage.readMore')}
              to={`/explicatifs/${article.slug}`}
            />
          ))}
        </div>
      )}
    </section>
  );
}
