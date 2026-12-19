import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import SectionHeading from '@/components/base/SectionHeading';
import FeedEmptyState from '@/components/feature/FeedEmptyState';
import { useLocale } from '@/hooks/useLocale';
import { useIsEditor } from '@/hooks/useIsEditor';
import { usePublishedArticles } from '@/hooks/usePublishedArticles';
import { EDITOR_PATH } from '@/lib/editorRoute';

const MAX_SLIDES = 5;
const AUTOPLAY_MS = 7000;

export default function PhotoReport() {
  const { t, tr } = useLocale();
  const isEditor = useIsEditor();
  const { articles, loading } = usePublishedArticles('reportages');
  const reports = articles.slice(0, MAX_SLIDES);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    setIndex(0);
  }, [reports.length]);

  useEffect(() => {
    if (paused || reports.length < 2) return undefined;
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % reports.length);
    }, AUTOPLAY_MS);
    return () => window.clearInterval(timer);
  }, [paused, reports.length]);

  const lead = reports[Math.min(index, Math.max(0, reports.length - 1))];
  const total = reports.length;
  const go = (direction: 1 | -1) => {
    if (total < 2) return;
    setIndex((current) => (current + direction + total) % total);
  };

  const gallery = lead ? lead.gallery : [];
  const cover = lead ? lead.image : '';
  const second = gallery[0]?.src ?? '';
  const third = gallery[1]?.src ?? '';
  const extra = gallery.length > 2 ? gallery.length - 2 : 0;
  const seriesLink = lead ? `/reportages/${lead.slug}` : '/reportages';

  return (
    <section className="site-gutter px-4 md:px-8 pt-6 md:pt-8 pb-2 md:pb-4">
      <SectionHeading title={t('section.photo.title')} to="/reportages" uppercase />

      {loading && !lead ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8 items-center">
          <div className="lg:col-span-4 order-2 lg:order-1 space-y-4">
            <div className="h-8 w-4/5 bg-background-100 animate-pulse" />
            <div className="h-4 w-full bg-background-100 animate-pulse" />
            <div className="h-4 w-3/4 bg-background-100 animate-pulse" />
          </div>
          <div className="lg:col-span-8 order-1 lg:order-2 h-[260px] md:h-[380px] bg-background-100 animate-pulse" />
        </div>
      ) : !lead ? (
        <div className="space-y-5">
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
        <div
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <div
            key={lead.slug}
            className="report-fade grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8 items-center"
          >
            <div className="lg:col-span-4 order-2 lg:order-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-block bg-accent-500 text-foreground-950 font-label text-[10px] font-extrabold uppercase tracking-[0.2em] px-2.5 py-1">
                  {t('section.photo.subtitle')}
                </span>
                {total > 1 && (
                  <span className="font-label text-[10px] font-extrabold uppercase tracking-[0.16em] text-foreground-500">
                    {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
                  </span>
                )}
              </div>
              <h3 className="mt-3 font-heading font-extrabold text-xl md:text-2xl leading-tight">
                {tr(lead.title)}
              </h3>
              <p className="mt-3 text-foreground-700 leading-relaxed text-sm md:text-base">
                {tr(lead.excerpt)}
              </p>
              <p className="mt-4 text-xs font-label uppercase tracking-widest text-foreground-500">
                {t('section.photo.credit')}
                {gallery.length > 0 && ` · ${gallery.length} ${t('section.photo.photos')}`}
              </p>
              <Link
                to={seriesLink}
                className="mt-7 inline-flex items-center gap-2 whitespace-nowrap px-6 py-3 bg-primary-500 text-background-50 font-label text-sm font-bold hover:bg-primary-600 cursor-pointer transition-colors"
              >
                {t('section.photo.button')} <i className="ri-gallery-line" />
              </Link>

              {total > 1 && (
                <div className="mt-6 flex items-center gap-3">
                  <div className="flex items-center gap-1.5">
                    {reports.map((report, slot) => (
                      <button
                        key={report.slug}
                        type="button"
                        onClick={() => setIndex(slot)}
                        aria-label={`${t('section.photo.subtitle')} ${slot + 1}`}
                        aria-current={slot === index}
                        className={`h-1.5 cursor-pointer transition-all duration-300 ${
                          slot === index
                            ? 'w-8 bg-primary-600'
                            : 'w-3 bg-foreground-950/20 hover:bg-foreground-950/40'
                        }`}
                      />
                    ))}
                  </div>
                  <div className="ml-auto flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => go(-1)}
                      aria-label={t('section.photo.prev')}
                      className="flex h-8 w-8 items-center justify-center border border-foreground-950/20 text-foreground-700 transition-colors hover:border-primary-600 hover:text-primary-700 cursor-pointer"
                    >
                      <i className="ri-arrow-left-s-line" />
                    </button>
                    <button
                      type="button"
                      onClick={() => go(1)}
                      aria-label={t('section.photo.next')}
                      className="flex h-8 w-8 items-center justify-center border border-foreground-950/20 text-foreground-700 transition-colors hover:border-primary-600 hover:text-primary-700 cursor-pointer"
                    >
                      <i className="ri-arrow-right-s-line" />
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="lg:col-span-8 order-1 lg:order-2 grid grid-cols-4 gap-3 md:gap-4">
              <Link
                to={seriesLink}
                className="col-span-4 md:col-span-2 md:row-span-2 h-56 md:h-[380px] overflow-hidden cursor-pointer group relative"
              >
                <img
                  src={cover}
                  alt={tr(lead.title)}
                  title={tr(lead.title)}
                  className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700"
                />
                {total > 1 && (
                  <span className="absolute right-3 top-3 inline-flex items-center gap-1.5 bg-foreground-950/70 px-2.5 py-1 font-label text-[10px] font-extrabold uppercase tracking-[0.14em] text-background-50">
                    <i className="ri-stack-line" /> {index + 1}/{total}
                  </span>
                )}
              </Link>

              {second ? (
                <Link
                  to={seriesLink}
                  className="col-span-2 md:col-span-2 h-40 md:h-[182px] overflow-hidden cursor-pointer group"
                >
                  <img
                    src={second}
                    alt={gallery[0]?.caption.fr || tr(lead.title)}
                    title={gallery[0]?.caption.fr || tr(lead.title)}
                    className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700"
                  />
                </Link>
              ) : (
                <div className="col-span-2 md:col-span-2 h-40 md:h-[182px] flex flex-col items-center justify-center gap-2 border border-dashed border-foreground-950/15 bg-background-100/40 text-foreground-400">
                  <span className="flex h-8 w-8 items-center justify-center text-2xl">
                    <i className="ri-image-2-line" />
                  </span>
                  <span className="font-label text-[10px] uppercase tracking-[0.14em]">
                    {t('section.photo.slot')} 2
                  </span>
                </div>
              )}

              {third ? (
                <Link
                  to={seriesLink}
                  className="col-span-2 md:col-span-2 h-40 md:h-[182px] overflow-hidden relative cursor-pointer group"
                >
                  <img
                    src={third}
                    alt={gallery[1]?.caption.fr || tr(lead.title)}
                    title={gallery[1]?.caption.fr || tr(lead.title)}
                    className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700"
                  />
                  {extra > 0 && (
                    <span className="absolute inset-0 bg-foreground-950/60 flex items-center justify-center text-background-50 font-heading font-bold text-2xl">
                      +{extra}
                    </span>
                  )}
                </Link>
              ) : (
                <div className="col-span-2 md:col-span-2 h-40 md:h-[182px] flex flex-col items-center justify-center gap-2 border border-dashed border-foreground-950/15 bg-background-100/40 text-foreground-400">
                  <span className="flex h-8 w-8 items-center justify-center text-2xl">
                    <i className="ri-image-2-line" />
                  </span>
                  <span className="font-label text-[10px] uppercase tracking-[0.14em]">
                    {t('section.photo.slot')} 3
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}