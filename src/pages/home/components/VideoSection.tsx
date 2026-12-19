import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import SectionHeading from '@/components/base/SectionHeading';
import { useLocale } from '@/hooks/useLocale';
import { useYoutubeDurations } from '@/hooks/useYoutubeDurations';
import { fetchPublishedVideos, handleThumbnailError, toVideoViewItem, type VideoViewItem } from '@/lib/videos';
import VideoStagePlayer from './VideoStagePlayer';

const HOME_LIMIT = 6;

export default function VideoSection() {
  const { t, tr } = useLocale();
  const [library, setLibrary] = useState<VideoViewItem[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [featuredKey, setFeaturedKey] = useState<string | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const rows = await fetchPublishedVideos();
        if (!alive) return;
        setLibrary(
          rows
            .map(toVideoViewItem)
            .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
            .slice(0, HOME_LIMIT),
        );
      } catch {
        if (alive) setLibrary([]);
      } finally {
        if (alive) setLoaded(true);
      }
    };
    void load();
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node || library.length === 0) return undefined;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return undefined;

    const rect = node.getBoundingClientRect();
    const viewportShare = window.innerHeight / Math.max(rect.height, 1);
    const threshold = Math.min(0.45, Math.max(0.12, viewportShare * 0.7));

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        setPlaying(entry.isIntersecting);
      },
      { threshold },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [library.length]);

  const durations = useYoutubeDurations(library.map((video) => video.youtubeId));
  const durationOf = (youtubeId: string) => durations[youtubeId] || '';

  if (!loaded || library.length === 0) return null;

  const featured = library.find((video) => video.key === featuredKey) ?? library[0];
  const featuredTitle = tr(featured.title);
  const others = library.filter((video) => video.key !== featured.key);

  const playOnStage = (video: VideoViewItem) => {
    setFeaturedKey(video.key);
    setPlaying(true);
  };

  return (
    <section ref={sectionRef} className="bg-background-50 pt-6 md:pt-8 pb-8 md:pb-12">
      <div className="site-gutter px-4 md:px-8">
        <SectionHeading title={t('section.videos.title')} uppercase />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8">
          <div className="lg:col-span-7">
            <div className="relative w-full aspect-video overflow-hidden bg-background-100">
              {playing ? (
                <div className="relative w-full h-full bg-foreground-950 dark:bg-background-950">
                  {featured.youtubeId ? (
                    <VideoStagePlayer
                      key={featured.key}
                      youtubeId={featured.youtubeId}
                      title={featuredTitle}
                      soundHintLabel={t('section.videos.sound')}
                      unavailableLabel={t('section.videos.unavailable')}
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-background-200 dark:text-background-800 gap-3 px-6 text-center">
                      <i className="ri-film-line text-5xl text-accent-500" />
                      <p className="font-label text-sm">{t('section.videos.playing')} « {featuredTitle} »</p>
                    </div>
                  )}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setPlaying(true)}
                  className="group w-full h-full block cursor-pointer"
                  aria-label={featuredTitle}
                >
                  <img src={featured.image} alt={featuredTitle} title={featuredTitle} onError={handleThumbnailError} className="w-full h-full object-cover object-center" />
                  <span className="absolute inset-0 bg-foreground-950/25 group-hover:bg-foreground-950/10 dark:bg-foreground-50/25 dark:group-hover:bg-foreground-50/10 transition-colors" />
                  <span className="absolute inset-0 flex items-center justify-center">
                    <span className="w-14 h-14 md:w-16 md:h-16 rounded-full bg-accent-500 text-foreground-950 dark:text-foreground-50 flex items-center justify-center text-3xl md:text-4xl group-hover:scale-110 transition-transform">
                      <i className="ri-play-fill" />
                    </span>
                  </span>
                </button>
              )}
            </div>
            <div className="mt-3 flex items-start justify-between gap-4">
              <button
                type="button"
                onClick={() => setPlaying(true)}
                className="group flex min-w-0 flex-1 items-start gap-2 text-left cursor-pointer"
                title={featuredTitle}
              >
                <h3 className="min-w-0 truncate font-heading font-semibold leading-snug text-foreground-950 text-[19px] md:text-[26px] transition-colors group-hover:text-accent-700">
                  {featuredTitle}
                </h3>
                <i className="ri-play-circle-line mt-1 md:mt-1.5 shrink-0 text-lg md:text-xl text-accent-700 transition-transform duration-300 group-hover:scale-110" />
              </button>
            </div>
          </div>
          <div className="lg:col-span-5 flex flex-col gap-2.5 lg:justify-between">
            {others.map((video) => {
              const itemDuration = durationOf(video.youtubeId);
              return (
                <button
                  type="button"
                  key={video.key}
                  onClick={() => playOnStage(video)}
                  className="flex gap-4 text-left p-2 cursor-pointer transition-colors hover:bg-background-100"
                >
                  <div className="w-24 h-16 shrink-0 relative overflow-hidden">
                    <img src={video.image} alt={tr(video.title)} title={tr(video.title)} onError={handleThumbnailError} className="w-full h-full object-cover object-center" />
                    {itemDuration && (
                      <span className="absolute bottom-1 right-1 bg-foreground-950/80 text-background-50 dark:bg-foreground-50/80 dark:text-background-950 text-[10px] px-1.5 py-0.5 font-label">{itemDuration}</span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <span className="font-label text-[10px] uppercase tracking-widest text-accent-700 font-bold">{tr(video.date)}</span>
                    <p className="mt-1 font-heading text-[15px] font-semibold leading-snug text-foreground-950 truncate md:text-[17px]" title={tr(video.title)}>{tr(video.title)}</p>
                  </div>
                </button>
              );
            })}
            <Link
              to="/videos"
              className="self-end whitespace-nowrap font-label text-xs uppercase tracking-widest font-bold flex items-center gap-1.5 text-accent-700 hover:text-accent-600 cursor-pointer pt-1"
            >
              {t('common.seeAll')} <i className="ri-arrow-right-line" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}