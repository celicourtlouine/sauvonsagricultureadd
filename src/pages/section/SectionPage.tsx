import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import Header from '@/components/feature/Header';
import Footer from '@/components/feature/Footer';
import SectionGridCard from '@/components/feature/SectionGridCard';
import PageTitleBand from '@/components/feature/PageTitleBand';
import FeedEmptyState from '@/components/feature/FeedEmptyState';
import { useLocale } from '@/hooks/useLocale';
import { useIsEditor } from '@/hooks/useIsEditor';
import { usePublishedArticles } from '@/hooks/usePublishedArticles';
import type { ArticleSection } from '@/lib/articles';

/** 21 articles = exactly 7 rows of 3 columns per page. */
const PAGE_SIZE = 21;

const normalize = (value: string): string =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

interface Props {
  titleKey: string;
  basePath: string;
  /** Optional panel rendered between the title band and the grid. */
  subNav?: ReactNode;
  /** Optional author name: only matching articles are shown. */
  filterAuthor?: string;
  /** Optional custom empty-state translations. */
  emptyTitleKey?: string;
  emptyHintKey?: string;
  editorEmptyAction?: ReactNode;
}

export default function SectionPage({
  titleKey,
  basePath,
  subNav,
  filterAuthor,
  emptyTitleKey,
  emptyHintKey,
  editorEmptyAction,
}: Props) {
  const { t, tr } = useLocale();
  const isEditor = useIsEditor();
  const sectionKey = basePath.replace(/^\//, '') as ArticleSection;
  const { articles: fetchedArticles, loading, failed, reload } = usePublishedArticles(sectionKey);
  const [page, setPage] = useState(1);
  const gridRef = useRef<HTMLDivElement>(null);

  const articles = useMemo(() => {
    if (!filterAuthor) return fetchedArticles;
    const needle = normalize(filterAuthor);
    return fetchedArticles.filter((article) => normalize(article.author).includes(needle));
  }, [fetchedArticles, filterAuthor]);

  useEffect(() => {
    setPage(1);
  }, [sectionKey, filterAuthor]);

  const totalPages = Math.max(1, Math.ceil(articles.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageArticles = useMemo(
    () => articles.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE),
    [articles, currentPage],
  );
  const sectionLabel = t(titleKey);

  const goToPage = (target: number) => {
    setPage(target);
    if (gridRef.current) {
      const top = gridRef.current.getBoundingClientRect().top + window.scrollY - 120;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-background-50 text-foreground-950">
      <Header />

      <main>
        <PageTitleBand label={sectionLabel} />

        {subNav}

        <section className="site-gutter px-4 md:px-8 pb-14 md:pb-20 pt-4 md:pt-5" ref={gridRef}>
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 md:gap-x-8 gap-y-10 md:gap-y-12">
              {Array.from({ length: 6 }, (_, index) => (
                <div key={index} className="flex flex-col bg-foreground-950 dark:bg-background-100">
                  <div className="w-full aspect-[16/10] bg-foreground-800 dark:bg-background-300 animate-pulse" />
                  <div className="p-4 md:p-5 space-y-3">
                    <div className="h-2.5 w-1/3 bg-foreground-800 dark:bg-background-300 animate-pulse" />
                    <div className="h-4 w-full bg-foreground-800 dark:bg-background-300 animate-pulse" />
                    <div className="h-4 w-4/5 bg-foreground-800 dark:bg-background-300 animate-pulse" />
                    <div className="h-3 w-full bg-foreground-800 dark:bg-background-300 animate-pulse" />
                  </div>
                </div>
              ))}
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
          ) : pageArticles.length === 0 ? (
            <div className="space-y-6">
              <FeedEmptyState
                title={
                  emptyTitleKey
                    ? t(emptyTitleKey)
                    : isEditor
                      ? t('feed.empty.section')
                      : t('feed.public.section')
                }
                hint={
                  emptyHintKey
                    ? t(emptyHintKey)
                    : isEditor
                      ? t('feed.empty.sectionHint')
                      : t('feed.public.hint')
                }
                icon="ri-newspaper-line"
              />
              {isEditor && editorEmptyAction}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 md:gap-x-8 gap-y-10 md:gap-y-12">
              {pageArticles.map((article) => (
                <SectionGridCard
                  key={article.slug}
                  image={article.image}
                  title={tr(article.title)}
                  excerpt={tr(article.excerpt)}
                  date={tr(article.date)}
                  readTime={article.readTime}
                  readMoreLabel={t('sectionPage.readMore')}
                  to={`${basePath}/${article.slug}`}
                />
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <nav className="mt-12 flex items-center justify-center gap-2" aria-label={t('sectionPage.pagination')}>
              <button
                type="button"
                onClick={() => goToPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                aria-label={t('sectionPage.previousPage')}
                className="w-10 h-10 flex items-center justify-center border border-foreground-950/20 rounded-full text-base hover:bg-primary-800 hover:border-primary-800 hover:text-background-50 transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-foreground-950 disabled:hover:border-foreground-950/20"
              >
                <i className="ri-arrow-left-s-line" />
              </button>
              {Array.from({ length: totalPages }, (_, index) => index + 1).map((pageNumber) => (
                <button
                  key={pageNumber}
                  type="button"
                  onClick={() => goToPage(pageNumber)}
                  aria-current={pageNumber === currentPage ? 'page' : undefined}
                  className={`w-10 h-10 flex items-center justify-center rounded-full font-label text-[12px] font-extrabold cursor-pointer transition-colors border ${
                    pageNumber === currentPage
                      ? 'bg-primary-800 border-primary-800 text-background-50'
                      : 'bg-background-50 border-foreground-950/20 text-foreground-700 hover:border-primary-600 hover:text-primary-700'
                  }`}
                >
                  {pageNumber}
                </button>
              ))}
              <button
                type="button"
                onClick={() => goToPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                aria-label={t('sectionPage.nextPage')}
                className="w-10 h-10 flex items-center justify-center border border-foreground-950/20 rounded-full text-base hover:bg-primary-800 hover:border-primary-800 hover:text-background-50 transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-foreground-950 disabled:hover:border-foreground-950/20"
              >
                <i className="ri-arrow-right-s-line" />
              </button>
            </nav>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}