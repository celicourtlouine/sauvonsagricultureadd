import { useRef, useState } from 'react';
import useYoutubeAudio from '@/hooks/useYoutubeAudio';
import { readSoundPreference } from '@/lib/videoSoundPreference';
import { youtubeEmbedUrl, youtubeThumbUrl, youtubeWatchUrl } from '@/lib/youtubeEmbed';

interface Props {
  youtubeId: string;
  title: string;
  soundHintLabel: string;
  openLabel?: string;
  unavailableLabel?: string;
}

export default function VideoStagePlayer({
  youtubeId,
  title,
  openLabel = 'Ouvrir sur YouTube',
  unavailableLabel = 'Cette vidéo ne peut pas être lue ici',
}: Props) {
  const [startMuted] = useState(() => readSoundPreference() === 'off');
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const { unavailable } = useYoutubeAudio({
    iframeRef,
    videoKey: youtubeId,
    startMuted,
  });

  return (
    <div className="relative h-full w-full bg-foreground-950">
      <iframe
        ref={iframeRef}
        src={youtubeEmbedUrl(youtubeId, { autoplay: false, muted: startMuted })}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
        className="absolute inset-0 h-full w-full border-0"
      />

      {unavailable && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-foreground-950 px-6 text-center">
          <img
            src={youtubeThumbUrl(youtubeId)}
            alt={title}
            title={title}
            className="absolute inset-0 h-full w-full object-cover object-center opacity-35"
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
  );
}