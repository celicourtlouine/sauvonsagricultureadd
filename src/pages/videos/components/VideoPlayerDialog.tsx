import { useEffect, useRef, useState } from 'react';
import useYoutubeAudio from '@/hooks/useYoutubeAudio';
import { readSoundPreference } from '@/lib/videoSoundPreference';
import { handleThumbnailError } from '@/lib/videos';
import { youtubeEmbedUrl, youtubeThumbUrl, youtubeWatchUrl } from '@/lib/youtubeEmbed';

interface Props {
  title: string;
  duration: string;
  date: string;
  description: string;
  image: string;
  youtubeId: string;
  playingLabel: string;
  closeLabel: string;
  soundLabel: string;
  openLabel: string;
  unavailableLabel: string;
  pauseLabel?: string;
  playLabel?: string;
  muteLabel?: string;
  unmuteLabel?: string;
  fullscreenLabel?: string;
  exitFullscreenLabel?: string;
  endLabel?: string;
  replayLabel?: string;
  onClose: () => void;
}

export default function VideoPlayerDialog({
  title,
  duration,
  date,
  description,
  image,
  youtubeId,
  playingLabel,
  closeLabel,
  openLabel,
  unavailableLabel,
  onClose,
}: Props) {
  const hasDuration = Boolean(duration) && duration !== '--:--';
  const frameRef = useRef<HTMLIFrameElement | null>(null);
  const [startMuted] = useState(() => readSoundPreference() === 'off');
  const { unavailable } = useYoutubeAudio({
    iframeRef: frameRef,
    videoKey: youtubeId,
    startMuted,
  });

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[70] overflow-y-auto bg-foreground-950/85 dark:bg-foreground-50/90">
      <button
        type="button"
        aria-label={closeLabel}
        onClick={onClose}
        className="fixed inset-0 h-full w-full cursor-pointer"
      />
      <div className="relative flex min-h-full w-full items-center justify-center px-3 py-6 md:px-6 md:py-10">
        <div
          role="dialog"
          aria-modal="true"
          aria-label={title}
          className="relative m-auto w-full max-w-4xl bg-background-50 text-foreground-950 shadow-2xl"
        >
          <div className="flex items-center justify-between gap-4 px-4 md:px-6 py-3 border-b border-background-200">
            {youtubeId ? (
              <a
                href={youtubeWatchUrl(youtubeId)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 whitespace-nowrap font-label text-[10px] font-extrabold uppercase tracking-[0.14em] text-foreground-600 hover:text-foreground-950 transition-colors cursor-pointer"
              >
                <span className="flex h-3.5 w-3.5 items-center justify-center">
                  <i className="ri-youtube-line" />
                </span>
                {openLabel}
              </a>
            ) : (
              <span />
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label={closeLabel}
              className="w-8 h-8 flex items-center justify-center rounded-full text-foreground-700 hover:bg-foreground-950 hover:text-background-50 dark:hover:bg-foreground-50 dark:hover:text-background-950 transition-colors cursor-pointer"
            >
              <i className="ri-close-line text-lg" />
            </button>
          </div>

          <div className="relative w-full aspect-video bg-foreground-950 dark:bg-background-950 overflow-hidden">
            {youtubeId ? (
              <iframe
                ref={frameRef}
                src={youtubeEmbedUrl(youtubeId, { autoplay: false, muted: startMuted })}
                title={title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
                className="w-full h-full border-0"
              />
            ) : (
              <>
                <img
                  src={image}
                  alt={title}
                  title={title}
                  onError={handleThumbnailError}
                  className="w-full h-full object-cover object-top opacity-60"
                />
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center text-background-50 dark:text-background-950">
                  <span className="w-16 h-16 rounded-full bg-accent-500 text-foreground-950 dark:text-foreground-50 flex items-center justify-center text-3xl">
                    <i className="ri-play-fill" />
                  </span>
                  <p className="font-label text-[11px] uppercase tracking-[0.18em] text-background-200 dark:text-background-800">
                    {playingLabel} « {title} »
                  </p>
                  <p className="font-label text-[10px] uppercase tracking-[0.16em] text-background-400 dark:text-background-700">
                    {hasDuration ? duration : playingLabel}
                  </p>
                </div>
              </>
            )}

            {unavailable && (
              <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 px-6 text-center">
                <img
                  src={youtubeThumbUrl(youtubeId)}
                  alt={title}
                  title={title}
                  className="absolute inset-0 h-full w-full object-cover object-center opacity-30"
                />
                <div className="relative flex flex-col items-center gap-3">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-accent-500 text-foreground-950 text-2xl">
                    <i className="ri-youtube-line" />
                  </span>
                  <p className="max-w-md font-label text-[11px] uppercase tracking-[0.16em] text-background-100">
                    {unavailableLabel}
                  </p>
                  <a
                    href={youtubeWatchUrl(youtubeId)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-accent-500 px-4 py-2 font-label text-[11px] font-extrabold uppercase tracking-[0.14em] text-foreground-950 transition-colors hover:bg-accent-400 cursor-pointer"
                  >
                    <span className="flex h-4 w-4 items-center justify-center">
                      <i className="ri-external-link-line" />
                    </span>
                    {openLabel}
                  </a>
                </div>
              </div>
            )}
          </div>

          <div className="px-4 md:px-6 py-5 md:py-6">
            <h2 className="font-heading font-bold text-xl md:text-2xl leading-snug">{title}</h2>
            <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 font-label text-[10px] uppercase tracking-[0.14em] text-foreground-500">
              <span className="whitespace-nowrap">{date}</span>
              {hasDuration && (
                <>
                  <span aria-hidden="true" className="w-1 h-1 bg-foreground-400" />
                  <span className="flex items-center gap-1 whitespace-nowrap">
                    <i className="ri-time-line" /> {duration}
                  </span>
                </>
              )}
            </p>
            <p className="mt-4 text-sm md:text-base leading-relaxed text-foreground-700">{description}</p>
          </div>
        </div>
      </div>
    </div>
  );
}