import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Header from '@/components/feature/Header';
import Footer from '@/components/feature/Footer';
import PageTitleBand from '@/components/feature/PageTitleBand';
import VideoCard from '@/pages/videos/components/VideoCard';
import VideoPlayerDialog from '@/pages/videos/components/VideoPlayerDialog';
import { useLocale } from '@/hooks/useLocale';
import { useYoutubeDurations } from '@/hooks/useYoutubeDurations';
import { fetchPublishedVideos, toVideoViewItem, type VideoViewItem } from '@/lib/videos';

export default function VideosPage() {
  const { t, tr } = useLocale();
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [items, setItems] = useState<VideoViewItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const rows = await fetchPublishedVideos();
        if (!active) return;
        setItems(
          rows
            .map(toVideoViewItem)
            .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)),
        );
      } catch {
        if (active) setItems([]);
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, []);

  const durations = useYoutubeDurations(items.map((item) => item.youtubeId));

  const durationOf = (youtubeId: string) => durations[youtubeId] || '';

  const requestedVideo = searchParams.get('video');

  useEffect(() => {
    if (!requestedVideo) return;
    if (!items.some((item) => item.key === requestedVideo)) return;
    setActiveKey(requestedVideo);
    const next = new URLSearchParams(searchParams);
    next.delete('video');
    setSearchParams(next, { replace: true });
  }, [requestedVideo, items, searchParams, setSearchParams]);

  const active = activeKey ? items.find((item) => item.key === activeKey) : undefined;

  return (
    <div className="flex min-h-screen flex-col bg-background-50 text-foreground-950">
      <Header />

      <main className="flex-1">
        <PageTitleBand label={t('section.videos.title')} />

        <section className="site-gutter px-4 pb-14 pt-4 md:px-8 md:pb-20 md:pt-5">
          {loading ? (
            <div className="flex items-center justify-center gap-3 py-16 text-sm text-foreground-600">
              <span className="flex h-4 w-4 animate-spin items-center justify-center">
                <i className="ri-loader-4-line" />
              </span>
              Chargement des vidéos…
            </div>
          ) : items.length === 0 ? (
            <div className="mx-auto max-w-xl py-14 text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-background-100 text-2xl text-foreground-400">
                <i className="ri-youtube-line" />
              </span>
              <p className="mt-4 font-heading text-lg font-bold text-foreground-800">
                Aucune vidéo publiée pour le moment
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-foreground-500">
                Les vidéos ajoutées et publiées depuis l’espace rédaction apparaîtront ici,
                de la plus récente à la plus ancienne.
              </p>
              <Link
                to="/redaction?section=videos"
                className="mt-5 inline-flex items-center gap-2 whitespace-nowrap border border-foreground-950/20 px-4 py-2.5 font-label text-[11px] font-extrabold uppercase tracking-[0.14em] text-foreground-700 transition-colors hover:border-primary-600 hover:text-primary-700 cursor-pointer"
              >
                <span className="flex h-4 w-4 items-center justify-center">
                  <i className="ri-add-line" />
                </span>
                Ajouter une vidéo
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 md:gap-x-8 md:gap-y-12 lg:grid-cols-3">
              {items.map((video) => (
                <VideoCard
                  key={video.key}
                  image={video.image}
                  title={tr(video.title)}
                  date={tr(video.date)}
                  duration={video.youtubeId ? durationOf(video.youtubeId) : ''}
                  playLabel={t('videosPage.watch')}
                  onPlay={() => setActiveKey(video.key)}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      <Footer />

      {active && (
        <VideoPlayerDialog
          title={tr(active.title)}
          duration={durationOf(active.youtubeId)}
          date={tr(active.date)}
          description={tr(active.description)}
          image={active.image}
          youtubeId={active.youtubeId}
          playingLabel={t('videosPage.playing')}
          closeLabel={t('videosPage.close')}
          soundLabel={t('videosPage.sound')}
          openLabel={t('section.videos.openYoutube')}
          unavailableLabel={t('section.videos.unavailable')}
          playLabel={t('videosPage.play')}
          pauseLabel={t('videosPage.pause')}
          muteLabel={t('videosPage.mute')}
          unmuteLabel={t('videosPage.unmute')}
          fullscreenLabel={t('videosPage.fullscreen')}
          exitFullscreenLabel={t('videosPage.exitFullscreen')}
          endLabel={t('videosPage.end')}
          replayLabel={t('videosPage.replay')}
          onClose={() => setActiveKey(null)}
        />
      )}
    </div>
  );
}