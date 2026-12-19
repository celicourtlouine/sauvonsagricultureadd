import { Link } from 'react-router-dom';
import SectionHeading from '@/components/base/SectionHeading';
import FeedEmptyState from '@/components/feature/FeedEmptyState';
import { useLocale } from '@/hooks/useLocale';
import { useIsEditor } from '@/hooks/useIsEditor';
import { usePublishedArticles } from '@/hooks/usePublishedArticles';

export default function OpinionsSection() {
  const { t, tr } = useLocale();
  const isEditor = useIsEditor();
  const { articles, loading } = usePublishedArticles('opinions');
  const list = articles.slice(0, 4);

  return (
    <section className="bg-background-50 pt-6 md:pt-8 pb-2 md:pb-4">
      <div className="site-gutter px-4 md:px-8">
        <SectionHeading title={t('section.opinions.title')} to="/opinions" uppercase />

        {list.length === 0 ? (
          loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2">
              {[0, 1].map((slot) => (
                <div key={slot} className="h-[120px] my-4 bg-background-100 animate-pulse" />
              ))}
            </div>
          ) : (
            <FeedEmptyState
              title={isEditor ? t('feed.empty.opinions') : t('feed.public.opinions')}
              hint={isEditor ? t('feed.empty.opinionsHint') : t('feed.public.hint')}
              icon="ri-chat-quote-line"
              compact
            />
          )
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2">
            {list.map((article) => (
              <Link
                key={article.slug}
                to={`/${article.filter}/${article.slug}`}
                className="group py-4 cursor-pointer flex items-start gap-4 md:gap-5"
              >
                <div className="w-12 h-12 md:w-14 md:h-14 shrink-0 overflow-hidden rounded-full bg-background-200 ring-2 ring-foreground-950/10">
                  <img
                    src={article.image}
                    alt={article.author}
                    title={article.author}
                    className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="min-w-0">
                  <h3 className="font-heading font-normal text-lg md:text-xl leading-snug text-foreground-950 group-hover:text-primary-700 transition-colors">
                    « {tr(article.title)} »
                  </h3>
                  <p className="mt-3 text-sm">
                    <span className="font-bold text-foreground-950">{article.author}</span>{' '}
                    <span className="text-foreground-500">· {tr(article.date)}</span>{' '}
                    <span className="text-foreground-500">· {article.readTime}</span>
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}