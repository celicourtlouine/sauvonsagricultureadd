import { Link } from 'react-router-dom';
import { useLocale } from '@/hooks/useLocale';
import { useIsEditor } from '@/hooks/useIsEditor';
import FeedEmptyState from '@/components/feature/FeedEmptyState';
import type { SectionArticle } from '@/types/section';

interface Props {
  articles: SectionArticle[];
  loading: boolean;
}

const articlePath = (article: SectionArticle) => `/${article.filter}/${article.slug}`;

export default function SelectionRedaction({ articles, loading }: Props) {
  const { t, tr } = useLocale();
  const isEditor = useIsEditor();
  const pool = articles.slice(0, 5);
  const lead = pool.length > 0 ? pool[0] : null;
  const rest = pool.slice(1);

  return (
    <section className="site-gutter px-4 md:px-8 pt-6 md:pt-8 pb-2 md:pb-4">
      <div className="flex items-end justify-between gap-4 border-b-2 border-b-foreground-950 pb-3 mb-5 md:mb-6">
        <div className="flex items-center gap-3">
          <span className="w-2.5 h-2.5 bg-accent-500 shrink-0" />
          <h2 className="font-label text-[11px] md:text-[13px] font-extrabold uppercase tracking-[0.22em] whitespace-nowrap">
            {t('section.selection.title')}
          </h2>
        </div>
      </div>

      {!lead ? (
        loading ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
            <div className="lg:col-span-7 h-[260px] md:h-[420px] bg-background-100 animate-pulse" />
            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-7">
              {[0, 1, 2, 3].map((slot) => (
                <div key={slot} className="h-[220px] bg-background-100 animate-pulse" />
              ))}
            </div>
          </div>
        ) : (
          <FeedEmptyState
            title={isEditor ? t('feed.empty.selection') : t('feed.public.selection')}
            hint={t('feed.empty.selectionHint')}
            icon="ri-layout-grid-line"
          />
        )
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
          <article className="lg:col-span-7">
            <Link to={articlePath(lead)} className="group block cursor-pointer">
              <div className="w-full h-[260px] md:h-[420px] overflow-hidden relative">
                <img
                  src={lead.image}
                  alt={tr(lead.title)}
                  title={tr(lead.title)}
                  className="w-full h-full object-cover object-top group-hover:scale-[1.03] transition-transform duration-700"
                />
                <span className="absolute top-0 left-0 bg-accent-500 text-white font-label text-[10px] md:text-[11px] font-extrabold uppercase tracking-[0.18em] px-3 py-1.5">
                  {tr(lead.topic)}
                </span>
              </div>
              <h3 className="mt-4 md:mt-5 font-heading font-extrabold text-2xl md:text-4xl leading-[1.12] group-hover:text-primary-700 transition-colors">
                {tr(lead.title)}
              </h3>
              <p className="mt-3 text-sm md:text-base text-foreground-600 leading-relaxed text-justify">{tr(lead.excerpt)}</p>
              <div className="mt-3.5 flex flex-wrap items-center gap-x-3 gap-y-1 font-label text-[11px] uppercase tracking-wider text-foreground-500">
                <span className="whitespace-nowrap">{tr(lead.date)}</span>
                <span className="w-1 h-1 bg-foreground-300 rounded-full" />
                <span className="flex items-center gap-1 whitespace-nowrap">
                  <i className="ri-time-line" /> {lead.readTime}
                </span>
              </div>
            </Link>
          </article>

          <div className="lg:col-span-5">
            {rest.length === 0 ? (
              <div className="h-full min-h-[210px] flex items-center justify-center border border-dashed border-foreground-950/15 bg-background-100/40 px-6 py-10 text-center text-sm leading-relaxed text-foreground-500">
                {t('feed.empty.related')}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 md:gap-x-6 gap-y-7">
                {rest.map((item) => (
                  <article key={item.slug}>
                    <Link to={articlePath(item)} className="group block cursor-pointer">
                      <div className="w-full h-36 md:h-40 overflow-hidden">
                        <img
                          src={item.image}
                          alt={tr(item.title)}
                          title={tr(item.title)}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                      <span className="mt-3 block font-label text-[10px] font-extrabold uppercase tracking-[0.16em] text-primary-600">
                        {tr(item.topic)}
                      </span>
                      <h3 className="mt-1.5 font-heading font-bold text-sm md:text-base leading-snug group-hover:text-primary-700 transition-colors">
                        {tr(item.title)}
                      </h3>
                      <p className="mt-2 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 font-label text-[10.5px] text-foreground-500">
                        <span className="whitespace-nowrap">{tr(item.date)}</span>
                        <span aria-hidden="true" className="text-foreground-300">·</span>
                        <span className="flex items-center gap-1 whitespace-nowrap">
                          <i className="ri-time-line text-[11px]" /> {item.readTime}
                        </span>
                      </p>
                    </Link>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}