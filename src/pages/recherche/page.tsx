import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Header from '@/components/feature/Header';
import Footer from '@/components/feature/Footer';
import SectionGridCard from '@/components/feature/SectionGridCard';
import { useLocale } from '@/hooks/useLocale';
import { searchPublishedArticles, type ArticleSearchResult } from '@/lib/articles';
import { fetchPublishedVideos, handleThumbnailError, toVideoViewItem, type VideoViewItem } from '@/lib/videos';

export default function SearchPage() {
  const { t, tr, lang } = useLocale();
  const [searchParams, setSearchParams] = useSearchParams();
  const query = (searchParams.get('q') ?? '').trim();
  const [term, setTerm] = useState(query);
  const [results, setResults] = useState<ArticleSearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [libraryVideos, setLibraryVideos] = useState<VideoViewItem[]>([]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const rows = await fetchPublishedVideos();
        if (!active) return;
        setLibraryVideos(rows.map(toVideoViewItem));
      } catch {
        if (active) setLibraryVideos([]);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    setTerm(query);
  }, [query]);

  useEffect(() => {
    if (query.length < 2) {
      setResults([]);
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    const run = async () => {
      try {
        const rows = await searchPublishedArticles(query, lang, 24);
        if (active) setResults(rows);
      } catch {
        if (active) setResults([]);
      } finally {
        if (active) setLoading(false);
      }
    };
    void run();
    return () => {
      active = false;
    };
  }, [query, lang]);

  const videos = useMemo<VideoViewItem[]>(() => {
    const needle = query.toLowerCase();
    if (needle.length < 2) return [];

    return libraryVideos
      .filter((video) => {
        const haystack = [
          video.title.fr,
          video.title.en,
          video.description.fr,
          video.description.en,
        ]
          .join(' ')
          .toLowerCase();
        return haystack.includes(needle);
      })
      .slice(0, 12);
  }, [query, libraryVideos]);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = term.trim();
    if (!value) return;
    setSearchParams({ q: value });
  };

  const total = results.length + videos.length;

  return (
    <div className="flex min-h-screen flex-col bg-background-50 text-foreground-950">
      <Header />

      <main className="flex-1">
        <section className="site-gutter px-4 pb-7 pt-8 md:px-8 md:pb-9 md:pt-11">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="font-heading text-4xl font-extrabold uppercase leading-none tracking-tight text-foreground-950 md:text-6xl">
              {t('search.resultsTitle')}
            </h1>
            {query && (
              <p className="mt-4 text-sm text-foreground-600">
                {t('search.resultsFor')} <span className="font-bold text-primary-700">«&nbsp;{query}&nbsp;»</span>
                {!loading && <span className="text-foreground-400"> · {total} {t('search.count')}</span>}
              </p>
            )}
          </div>
          <div className="mx-auto mt-6 h-1.5 w-full max-w-5xl rounded-full bg-accent-500 md:mt-8 md:h-2" />
        </section>

        <section className="site-gutter px-4 pb-6 md:px-8">
          <form onSubmit={handleSubmit} role="search" className="mx-auto flex max-w-2xl items-center gap-2 rounded-full border border-background-300 bg-background-100/60 pl-4 pr-1.5 py-1.5 focus-within:border-primary-500 focus-within:bg-background-50 transition-colors">
            <span className="flex h-5 w-5 shrink-0 items-center justify-center text-foreground-400">
              <i className="ri-search-line text-lg" />
            </span>
            <input
              type="search"
              name="q"
              value={term}
              onChange={(event) => setTerm(event.target.value)}
              placeholder={t('search.placeholder')}
              aria-label={t('search.placeholder')}
              className="min-w-0 flex-1 border-0 bg-transparent text-sm text-foreground-950 placeholder:text-foreground-400 outline-none md:text-base"
            />
            <button
              type="submit"
              className="shrink-0 whitespace-nowrap rounded-full bg-primary-700 px-4 py-2 font-label text-[11px] font-extrabold uppercase tracking-[0.12em] text-background-50 transition-colors hover:bg-primary-800 cursor-pointer"
            >
              {t('search.submit')}
            </button>
          </form>
        </section>

        <section className="site-gutter px-4 pb-16 pt-6 md:px-8 md:pb-20 md:pt-8">
          {!query ? (
            <div className="mx-auto max-w-xl py-14 text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-background-100 text-2xl text-foreground-400">
                <i className="ri-search-line" />
              </span>
              <p className="mt-4 font-heading text-lg font-bold text-foreground-800">{t('search.noQuery')}</p>
              <p className="mt-1.5 text-sm text-foreground-500">{t('search.noQueryHint')}</p>
            </div>
          ) : loading ? (
            <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 md:gap-x-8 md:gap-y-12 lg:grid-cols-3">
              {Array.from({ length: 3 }, (_, index) => (
                <div key={index} className="space-y-3">
                  <div className="aspect-[5/4] w-full animate-pulse bg-background-100" />
                  <div className="h-4 w-4/5 animate-pulse bg-background-100" />
                  <div className="h-3 w-2/5 animate-pulse bg-background-100" />
                </div>
              ))}
            </div>
          ) : total === 0 ? (
            <div className="mx-auto max-w-xl py-14 text-center">
              <p className="font-heading text-lg font-bold text-foreground-800">
                {t('search.empty')} «&nbsp;{query}&nbsp;»
              </p>
              <p className="mt-1.5 text-sm text-foreground-500">{t('search.emptyHint')}</p>
            </div>
          ) : (
            <div className="space-y-14">
              {results.length > 0 && (
                <div>
                  <h2 className="font-label text-[11px] font-extrabold uppercase tracking-[0.2em] text-foreground-500">
                    {t('search.inArticles')} ({results.length})
                  </h2>
                  <div className="mt-5 h-px w-full bg-background-200" />
                  <div className="mt-8 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 md:gap-x-8 md:gap-y-12 lg:grid-cols-3">
                    {results.map((article) => (
                      <SectionGridCard
                        key={article.slug}
                        image={article.image}
                        title={article.title}
                        excerpt={article.excerpt}
                        date={article.date}
                        readTime={article.readTime}
                        readMoreLabel={t('sectionPage.readMore')}
                        to={`/${article.section}/${article.slug}`}
                      />
                    ))}
                  </div>
                </div>
              )}

              {videos.length > 0 && (
                <div>
                  <h2 className="font-label text-[11px] font-extrabold uppercase tracking-[0.2em] text-foreground-500">
                    {t('search.inVideos')} ({videos.length})
                  </h2>
                  <div className="mt-5 h-px w-full bg-background-200" />
                  <div className="mt-8 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 md:gap-x-8 md:gap-y-12 lg:grid-cols-3">
                    {videos.map((video) => (
                      <Link key={video.key} to={`/videos?video=${video.key}`} className="group flex flex-col w-full text-left cursor-pointer">
                        <div className="relative w-full aspect-video overflow-hidden bg-background-100">
                          <img
                            src={video.image}
                            alt={tr(video.title)}
                            title={tr(video.title)}
                            onError={handleThumbnailError}
                            className="w-full h-full object-cover object-center group-hover:scale-[1.04] transition-transform duration-700 ease-out"
                          />
                          <span className="absolute inset-0 bg-foreground-950/15 group-hover:bg-foreground-950/30 transition-colors" />
                          <span className="absolute inset-0 flex items-center justify-center">
                            <span className="w-12 h-12 md:w-14 md:h-14 rounded-full bg-background-50/92 text-primary-800 flex items-center justify-center text-xl md:text-2xl group-hover:bg-accent-500 group-hover:text-foreground-950 transition-colors">
                              <i className="ri-play-fill" />
                            </span>
                          </span>
                        </div>
                        <h3 className="mt-3 md:mt-4 font-heading font-semibold text-[17px] md:text-[20px] leading-[1.35] tracking-[-0.005em] line-clamp-3 group-hover:text-primary-700 transition-colors">
                          {tr(video.title)}
                        </h3>
                        <span className="mt-2.5 font-label text-[10px] uppercase tracking-[0.14em] text-foreground-500 whitespace-nowrap">
                          {tr(video.date)}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}