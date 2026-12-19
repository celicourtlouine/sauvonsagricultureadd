import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import Header from '@/components/feature/Header';
import Footer from '@/components/feature/Footer';
import SectionGridCard from '@/components/feature/SectionGridCard';
import ReadingProgress from '@/components/feature/ReadingProgress';
import BackToTopButton from '@/components/feature/BackToTopButton';
import ArticleShare from '@/components/feature/ArticleShare';
import { useLocale } from '@/hooks/useLocale';
import NotFound from '@/pages/NotFound';
import { fetchPublishedArticleBySlug, fetchPublishedArticles, type ArticleSection } from '@/lib/articles';
import { ArticleBody, usedGalleryIndexes } from '@/lib/richText';
import type { SectionArticle } from '@/types/section';

const SECTION_META: { key: ArticleSection; titleKey: string }[] = [
  { key: 'actualites', titleKey: 'nav.news' },
  { key: 'entretiens', titleKey: 'nav.interviews' },
  { key: 'explicatifs', titleKey: 'nav.explainers' },
  { key: 'portraits', titleKey: 'nav.portraits' },
  { key: 'economie', titleKey: 'nav.economy' },
  { key: 'environnement', titleKey: 'nav.environment' },
  { key: 'societe', titleKey: 'nav.society' },
  { key: 'productions', titleKey: 'nav.productions' },
  { key: 'opinions', titleKey: 'section.opinions.title' },
  { key: 'chroniques', titleKey: 'section.columns.title' },
  { key: 'reportages', titleKey: 'section.photo.title' },
];

export default function ArticlePage() {
  const { sectionSlug, slug } = useParams();
  const { t, tr, lang } = useLocale();

  const meta = SECTION_META.find((entry) => entry.key === sectionSlug) ?? null;

  const [liveArticle, setLiveArticle] = useState<SectionArticle | null>(null);
  const [liveRelated, setLiveRelated] = useState<SectionArticle[]>([]);
  const [resolving, setResolving] = useState(true);

  useEffect(() => {
    let active = true;
    setResolving(true);
    setLiveArticle(null);
    setLiveRelated([]);

    const run = async () => {
      if (!slug) {
        if (active) setResolving(false);
        return;
      }

      const found = await fetchPublishedArticleBySlug(slug);
      if (!active) return;
      setLiveArticle(found);
      setResolving(false);

      if (found) {
        const siblings = await fetchPublishedArticles(found.filter as ArticleSection);
        if (!active) return;
        setLiveRelated(siblings.filter((item) => item.slug !== found.slug).slice(0, 3));
      }
    };

    void run();

    return () => {
      active = false;
    };
  }, [slug]);

  const article = liveArticle;
  const related = liveRelated;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [sectionSlug, slug]);

  if (resolving && !article) {
    return (
      <div className="min-h-screen bg-background-50 text-foreground-950">
        <Header />
        <div className="flex items-center justify-center gap-3 py-32 text-sm text-foreground-600">
          <span className="flex h-4 w-4 animate-spin items-center justify-center">
            <i className="ri-loader-4-line" />
          </span>
          Chargement de l’article…
        </div>
        <Footer />
      </div>
    );
  }

  if (!meta || !article) {
    return <NotFound />;
  }

  const articleMeta = SECTION_META.find((entry) => entry.key === article.filter) ?? meta;
  const sectionLabel = t(articleMeta.titleKey);
  const blocks = article.body[lang];
  const inlinePhotos = usedGalleryIndexes(blocks);
  const remainingGallery = article.gallery
    .map((photo, index) => ({ photo, number: index + 1 }))
    .filter((entry) => !inlinePhotos.has(entry.number));
  const sectionPath = `/${articleMeta.key}`;
  const isOpinion = articleMeta.key === 'opinions' || articleMeta.key === 'chroniques';

  return (
    <div className="min-h-screen bg-background-50 text-foreground-950">
      <ReadingProgress />
      <Header />

      <main>
        <article className="site-gutter px-4 md:px-8 pt-8 md:pt-12 pb-16 md:pb-24">
          <header className="max-w-4xl mx-auto text-center">
            <h1 className="font-heading font-extrabold text-3xl md:text-5xl leading-[1.1] tracking-tight">
              {tr(article.title)}
            </h1>
            <p className="mt-4 md:mt-5 text-base md:text-lg leading-relaxed text-foreground-600 max-w-3xl mx-auto">
              {tr(article.excerpt)}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 font-label text-[10px] uppercase tracking-[0.16em] text-foreground-500">
              <span className="font-bold text-foreground-900 normal-case tracking-normal text-xs">
                {t('section.hero.by')} {article.author}
              </span>
              <span aria-hidden="true" className="w-1 h-1 bg-foreground-300 rounded-full" />
              <span className="whitespace-nowrap">{tr(article.date)}</span>
              <span aria-hidden="true" className="w-1 h-1 bg-foreground-300 rounded-full" />
              <span className="flex items-center gap-1 whitespace-nowrap">
                <i className="ri-time-line" /> {article.readTime}
              </span>
            </div>
          </header>

          {isOpinion ? (
            <figure className="max-w-5xl mx-auto mt-8 md:mt-10 flex justify-center">
              <div className="w-36 h-36 md:w-48 md:h-48 overflow-hidden rounded-full bg-background-100 ring-4 ring-foreground-950/5">
                <img
                  src={article.image}
                  alt={article.author}
                  title={`${article.author} — ${sectionLabel}`}
                  className="w-full h-full object-cover object-top"
                />
              </div>
            </figure>
          ) : (
            <figure className="max-w-5xl mx-auto mt-8 md:mt-10">
              <div className="w-full aspect-[16/9] overflow-hidden bg-background-100">
                <img
                  src={article.image}
                  alt={tr(article.title)}
                  title={`${tr(article.title)} — ${sectionLabel}`}
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <figcaption className="mt-2 font-label text-[10px] uppercase tracking-[0.14em] text-foreground-500">
                {tr(article.topic)} — {t('article.photoCredit')}
              </figcaption>
            </figure>
          )}

          <div className="max-w-5xl mx-auto mt-9 md:mt-12">
            <ArticleBody
              blocks={blocks}
              lang={lang}
              gallery={article.gallery}
              title={tr(article.title)}
            />

            {remainingGallery.length > 0 && (
              <section className="mt-10 md:mt-14 pt-8 border-t border-foreground-950/15">
                <div className="flex items-center gap-3">
                  <span className="w-2 h-2 bg-accent-500" />
                  <h2 className="font-label text-[11px] font-extrabold uppercase tracking-[0.22em]">
                    {t('article.gallery')} · {remainingGallery.length}
                  </h2>
                </div>
                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-5">
                  {remainingGallery.map(({ photo, number }, index) => (
                    <figure
                      key={`${photo.src}-${number}`}
                      className={index % 5 === 0 ? 'sm:col-span-2' : undefined}
                    >
                      <div className="w-full aspect-[4/3] overflow-hidden bg-background-100">
                        <img
                          src={photo.src}
                          alt={photo.caption[lang] || tr(article.title)}
                          title={photo.caption[lang] || tr(article.title)}
                          className="w-full h-full object-cover object-top"
                        />
                      </div>
                      <figcaption className="mt-2 flex items-start gap-2 text-xs leading-relaxed text-foreground-600">
                        <span className="font-label text-[10px] font-bold text-accent-700">
                          {String(number).padStart(2, '0')}
                        </span>
                        <span className="min-w-0">
                          <span className="block">
                            {photo.caption[lang] || `${tr(article.topic)} — ${article.author}`}
                          </span>
                          {photo.credit && (
                            <span className="mt-1 block font-label text-[10px] uppercase tracking-[0.14em] text-foreground-400">
                              {photo.credit}
                            </span>
                          )}
                        </span>
                      </figcaption>
                    </figure>
                  ))}
                </div>
              </section>
            )}

            <ArticleShare title={tr(article.title)} />
          </div>
        </article>

        {related.length > 0 && (
          <section className="site-gutter px-4 md:px-8 mt-14 md:mt-20 pt-10 border-t-2 border-foreground-950">
            <div className="flex items-center justify-center gap-3 mb-7 md:mb-9">
              <span className="h-px w-10 bg-foreground-950/20" />
              <h2 className="font-label text-[11px] font-extrabold uppercase tracking-[0.22em] text-center">
                {t('article.related')}
              </h2>
              <span className="h-px w-10 bg-foreground-950/20" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 md:gap-x-8 gap-y-10">
              {related.map((item) => (
                <SectionGridCard
                  key={item.slug}
                  image={item.image}
                  title={tr(item.title)}
                  excerpt={tr(item.excerpt)}
                  date={tr(item.date)}
                  readTime={item.readTime}
                  readMoreLabel={t('sectionPage.readMore')}
                  to={`${sectionPath}/${item.slug}`}
                />
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />
      <BackToTopButton threshold={80} />
    </div>
  );
}