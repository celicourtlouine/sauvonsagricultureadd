import { Link } from 'react-router-dom';
import SectionHeading from '@/components/base/SectionHeading';
import FeedEmptyState from '@/components/feature/FeedEmptyState';
import { useLocale } from '@/hooks/useLocale';
import { useIsEditor } from '@/hooks/useIsEditor';
import { usePublishedArticles } from '@/hooks/usePublishedArticles';

export default function Chroniques() {
  const { t, tr } = useLocale();
  const isEditor = useIsEditor();
  const { articles, loading } = usePublishedArticles('chroniques');
  const list = articles.slice(0, 3);

  return (
    <section className="bg-background-50 pt-6 md:pt-8 pb-2 md:pb-4">
      <div className="site-gutter px-4 md:px-8">
        <SectionHeading title={t('section.columns.title')} to="/chroniques" uppercase />

        {list.length === 0 ? (
          loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 md:gap-6">
              {[0, 1, 2].map((slot) => (
                <div key={slot} className="h-[240px] bg-background-100 animate-pulse" />
              ))}
            </div>
          ) : (
            <FeedEmptyState
              title={isEditor ? t('feed.empty.columns') : t('feed.public.columns')}
              hint={isEditor ? t('feed.empty.columnsHint') : t('feed.public.hint')}
              icon="ri-double-quotes-l"
              compact
            />
          )
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 md:gap-6">
            {list.map((article) => (
              <Link
                key={article.slug}
                to={`/${article.filter}/${article.slug}`}
                className="group bg-background-50 p-5 md:p-6 flex flex-col cursor-pointer border-t border-foreground-950/20 hover:bg-background-100/60 transition-colors border-b-4 border-transparent hover:border-accent-500"
              >
                <span className="font-label text-[11px] uppercase tracking-[0.2em] font-extrabold text-accent-700">
                  {tr(article.topic)}
                </span>
                <span className="mt-2 flex w-7 h-7 items-center justify-center text-2xl text-primary-200">
                  <i className="ri-double-quotes-l" />
                </span>
                <h3 className="font-heading font-bold text-lg md:text-xl leading-snug group-hover:text-primary-700 transition-colors">
                  {tr(article.title)}
                </h3>
                <div className="mt-auto pt-4 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full overflow-hidden shrink-0">
                    <img
                      src={article.image}
                      alt={article.author}
                      title={article.author}
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                  <div>
                    <p className="text-sm font-bold">{article.author}</p>
                    <p className="text-xs text-foreground-500">
                      {tr(article.date)} · {article.readTime}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}