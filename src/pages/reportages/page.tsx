import { Link } from 'react-router-dom';
import Header from '@/components/feature/Header';
import Footer from '@/components/feature/Footer';
import FeedEmptyState from '@/components/feature/FeedEmptyState';
import { useLocale } from '@/hooks/useLocale';
import { useIsEditor } from '@/hooks/useIsEditor';
import { usePublishedArticles } from '@/hooks/usePublishedArticles';
import { EDITOR_PATH } from '@/lib/editorRoute';
import type { SectionArticle } from '@/types/section';

const photoCount = (article: SectionArticle) => article.gallery.length;

export default function ReportagesPage() {
  const { t, tr } = useLocale();
  const isEditor = useIsEditor();
  const { articles, loading, failed, reload } = usePublishedArticles('reportages');
  const [lead, ...rest] = articles;

  return (
    <div className="min-h-screen bg-background-50 text-foreground-950">
      <Header />

      <main>
        <section className="site-gutter px-4 md:px-8 pt-8 md:pt-11 pb-7 md:pb-9">
          <div className="max-w-3xl mx-auto text-center">
            <span className="inline-flex items-center gap-2 font-label text-[10px] font-extrabold uppercase tracking-[0.24em] text-accent-700">
              <span className="w-2 h-2 bg-accent-500" />
              {t('reportagesPage.kicker')}
            </span>
            <h1 className="mt-4 font-heading font-extrabold uppercase text-4xl md:text-6xl leading-none tracking-tight">
              {t('section.photo.title')}
            </h1>
            <p className="mt-5 text-sm md:text-base leading-relaxed text-foreground-600">
              {t('reportagesPage.intro')}
            </p>
          </div>
          <div className="mt-6 md:mt-8 mx-auto w-full max-w-5xl h-1.5 md:h-2 rounded-full bg-accent-500" />
        </section>

        <section className="site-gutter px-4 md:px-8 pb-14 md:pb-20 pt-4 md:pt-6">
          {loading ? (
            <div className="space-y-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="lg:col-span-7 h-[300px] md:h-[440px] bg-background-100 animate-pulse" />
                <div className="lg:col-span-5 space-y-4">
                  <div className="h-6 w-1/3 bg-background-100 animate-pulse" />
                  <div className="h-10 w-4/5 bg-background-100 animate-pulse" />
                  <div className="h-4 w-full bg-background-100 animate-pulse" />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[0, 1, 2].map((slot) => (
                  <div key={slot} className="h-[300px] bg-background-100 animate-pulse" />
                ))}
              </div>
            </div>
          ) : failed ? (
            <div className="flex flex-col items-center gap-4 py-14 text-center">
              <p className="text-sm text-foreground-600">{t('feed.error')}</p>
              <button
                type="button"
                onClick={reload}
                className="inline-flex items-center gap-2 whitespace-nowrap border border-foreground-950/20 px-5 py-2.5 font-label text-[11px] font-extrabold uppercase tracking-[0.16em] text-foreground-700 hover:border-primary-600 hover:text-primary-700 transition-colors cursor-pointer"
              >
                <i className="ri-refresh-line" /> {t('feed.retry')}
              </button>
            </div>
          ) : !lead ? (
            <div className="space-y-6">
              <FeedEmptyState
                title={isEditor ? t('feed.empty.reportages') : t('feed.public.reportages')}
                hint={isEditor ? t('feed.empty.reportagesHint') : t('feed.public.hint')}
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
            <>
              <article className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center">
                <Link
                  to={`/reportages/${lead.slug}`}
                  className="group block lg:col-span-7 cursor-pointer"
                >
                  <div className="relative w-full h-[300px] md:h-[440px] overflow-hidden">
                    <img
                      src={lead.image}
                      alt={tr(lead.title)}
                      title={tr(lead.title)}
                      className="w-full h-full object-cover object-top group-hover:scale-[1.02] transition-transform duration-700"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-foreground-950/55 via-foreground-950/10 to-transparent dark:from-background-50/55 dark:via-background-50/10 dark:to-transparent" />
                    {photoCount(lead) > 0 && (
                      <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 border border-background-50/20 bg-foreground-950/35 px-3 py-1.5 font-label text-[10px] font-extrabold uppercase tracking-[0.14em] text-background-50 backdrop-blur-md dark:border-background-950/20 dark:bg-background-50/35 dark:text-background-950">
                        <i className="ri-stack-line" /> {photoCount(lead)} {t('section.photo.photos')}
                      </span>
                    )}
                  </div>
                </Link>
                <div className="lg:col-span-5">
                  <span className="inline-flex items-center gap-2 font-label text-[10px] font-extrabold uppercase tracking-[0.2em] text-accent-700">
                    <span className="w-2 h-2 bg-accent-500" />
                    {t('reportagesPage.latest')}
                  </span>
                  <h2 className="mt-4 font-heading font-extrabold text-2xl md:text-4xl leading-[1.12]">
                    <Link to={`/reportages/${lead.slug}`} className="hover:text-primary-700 transition-colors cursor-pointer">
                      {tr(lead.title)}
                    </Link>
                  </h2>
                  <p className="mt-4 text-base leading-relaxed text-foreground-700">{tr(lead.excerpt)}</p>
                  <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 font-label text-[11px] uppercase tracking-wider text-foreground-500">
                    <span className="whitespace-nowrap">{tr(lead.date)}</span>
                    <span className="w-1 h-1 bg-foreground-300 rounded-full" />
                    <span className="flex items-center gap-1 whitespace-nowrap">
                      <i className="ri-time-line" /> {lead.readTime}
                    </span>
                  </div>
                  <Link
                    to={`/reportages/${lead.slug}`}
                    className="mt-7 inline-flex items-center gap-2 whitespace-nowrap bg-primary-500 px-6 py-3 font-label text-[11px] font-extrabold uppercase tracking-[0.18em] text-background-50 hover:bg-primary-600 transition-colors cursor-pointer"
                  >
                    {t('reportagesPage.read')} <i className="ri-arrow-right-line" />
                  </Link>
                </div>
              </article>

              {rest.length > 0 && (
                <div className="mt-14 md:mt-20 pt-8 border-t border-foreground-950/15">
                  <div className="flex items-center gap-3 mb-7 md:mb-9">
                    <span className="w-2.5 h-2.5 bg-accent-500" />
                    <h2 className="font-label text-[11px] md:text-[13px] font-extrabold uppercase tracking-[0.22em]">
                      {t('reportagesPage.all')}
                    </h2>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 md:gap-x-8 gap-y-10">
                    {rest.map((article) => (
                      <article key={article.slug}>
                        <Link to={`/reportages/${article.slug}`} className="group block cursor-pointer">
                          <div className="relative w-full aspect-[5/4] overflow-hidden bg-background-100">
                            <img
                              src={article.image}
                              alt={tr(article.title)}
                              title={tr(article.title)}
                              className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                            />
                            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-foreground-950/45 via-transparent to-transparent dark:from-background-50/45" />
                            {photoCount(article) > 0 && (
                              <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 border border-background-50/20 bg-foreground-950/35 px-2 py-1 font-label text-[10px] font-bold text-background-50 backdrop-blur-md dark:border-background-950/20 dark:bg-background-50/35 dark:text-background-950">
                                <i className="ri-stack-line" /> {photoCount(article)}
                              </span>
                            )}
                          </div>
                          <h3 className="mt-3 font-heading font-bold text-lg md:text-xl leading-snug group-hover:text-primary-700 transition-colors">
                            {tr(article.title)}
                          </h3>
                          <p className="mt-2 text-sm text-foreground-600 leading-relaxed line-clamp-2">
                            {tr(article.excerpt)}
                          </p>
                          <p className="mt-3 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 font-label text-[10.5px] text-foreground-500">
                            <span className="whitespace-nowrap">{tr(article.date)}</span>
                            <span aria-hidden="true" className="text-foreground-300">·</span>
                            <span className="flex items-center gap-1 whitespace-nowrap">
                              <i className="ri-time-line text-[11px]" /> {article.readTime}
                            </span>
                          </p>
                        </Link>
                      </article>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}