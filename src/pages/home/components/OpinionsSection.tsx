import SectionHeading from '@/components/base/SectionHeading';
import FeedEmptyState from '@/components/feature/FeedEmptyState';
import SectionGridCard from '@/components/feature/SectionGridCard';
import { useLocale } from '@/hooks/useLocale';
import { useIsEditor } from '@/hooks/useIsEditor';
import type { SectionArticle } from '@/types/section';

type Props = { articles: SectionArticle[]; loading: boolean; hasFeatured: boolean };

export default function OpinionsSection({ articles, loading, hasFeatured }: Props) {
  const { t, tr } = useLocale();
  const isEditor = useIsEditor();
  const list = articles.slice(0, 4);

  return (
    <section className="bg-background-50 pt-6 md:pt-8 pb-2 md:pb-4">
      <div className="site-gutter px-4 md:px-8">
        <SectionHeading title={t('section.opinions.title')} to="/opinions" uppercase />

        {list.length === 0 ? (
          loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 md:gap-x-8 gap-y-6">
              {[0, 1, 2].map((slot) => (
                <div key={slot} className="h-[320px] bg-background-100 animate-pulse" />
              ))}
            </div>
          ) : (
            <FeedEmptyState
              title={hasFeatured ? t('feed.empty.alreadyFeatured') : isEditor ? t('feed.empty.opinions') : t('feed.public.opinions')}
              hint={hasFeatured ? t('feed.empty.alreadyFeaturedHint') : isEditor ? t('feed.empty.opinionsHint') : t('feed.public.hint')}
              icon="ri-chat-quote-line"
              compact
            />
          )
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 md:gap-x-8 gap-y-6">
            {list.map((article) => (
              <SectionGridCard
                key={article.slug}
                image={article.image}
                title={tr(article.title)}
                author={article.author}
                excerpt={tr(article.excerpt)}
                date={tr(article.date)}
                readTime={article.readTime}
                readMoreLabel={t('sectionPage.readMore')}
                to={`/${article.filter}/${article.slug}`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}