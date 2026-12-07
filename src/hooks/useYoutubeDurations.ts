import { useEffect, useState } from 'react';

interface YTPlayerInstance {
  getDuration: () => number;
  destroy: () => void;
}

interface YTNamespace {
  Player: new (
    element: HTMLElement,
    options: {
      videoId: string;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: (event: { target: YTPlayerInstance }) => void;
        onStateChange?: (event: { data: number; target: YTPlayerInstance }) => void;
        onError?: () => void;
      };
    },
  ) => YTPlayerInstance;
}

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let apiPromise: Promise<YTNamespace | null> | null = null;

function loadIframeApi(): Promise<YTNamespace | null> {
  if (typeof window === 'undefined') return Promise.resolve(null);
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (apiPromise) return apiPromise;

  apiPromise = new Promise<YTNamespace | null>((resolve) => {
    let settled = false;
    const finish = (value: YTNamespace | null) => {
      if (settled) return;
      settled = true;
      window.clearInterval(poll);
      resolve(value);
    };

    const previous = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (previous) previous();
      finish(window.YT ?? null);
    };

    const poll = window.setInterval(() => {
      if (window.YT?.Player) finish(window.YT);
    }, 300);

    const script = document.createElement('script');
    script.src = 'https://www.youtube.com/iframe_api';
    script.async = true;
    script.onerror = () => finish(null);
    document.head.appendChild(script);

    window.setTimeout(() => finish(window.YT ?? null), 15000);
  });

  return apiPromise;
}

export const formatYoutubeDuration = (totalSeconds: number): string => {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const pad = (value: number) => String(value).padStart(2, '0');
  return hours > 0 ? `${hours}:${pad(minutes)}:${pad(seconds)}` : `${minutes}:${pad(seconds)}`;
};

async function readDuration(videoId: string): Promise<string | null> {
  const YT = await loadIframeApi();
  if (!YT?.Player) return null;

  return new Promise<string | null>((resolve) => {
    const frame = document.createElement('div');
    frame.setAttribute('aria-hidden', 'true');
    frame.style.cssText =
      'position:fixed;left:-9999px;top:0;width:220px;height:130px;opacity:0;pointer-events:none;';

    const host = document.createElement('div');
    frame.appendChild(host);
    document.body.appendChild(frame);

    let settled = false;
    let player: YTPlayerInstance | null = null;

    const cleanup = () => {
      try {
        player?.destroy();
      } catch {
        // ignore
      }
      frame.remove();
    };

    const finish = (value: string | null) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timeout);
      cleanup();
      resolve(value);
    };

    const read = (target: YTPlayerInstance) => {
      const seconds = Math.round(target.getDuration?.() ?? 0);
      if (seconds > 0) finish(formatYoutubeDuration(seconds));
    };

    const timeout = window.setTimeout(() => finish(null), 12000);

    try {
      player = new YT.Player(host, {
        videoId,
        playerVars: {
          autoplay: 0,
          controls: 0,
          disablekb: 1,
          playsinline: 1,
          modestbranding: 1,
          rel: 0,
          origin: window.location.origin,
        },
        events: {
          onReady: (event) => read(event.target),
          onStateChange: (event) => {
            if (event.data === -1 || event.data === 1 || event.data === 2 || event.data === 5) {
              read(event.target);
            }
          },
          onError: () => finish(null),
        },
      });
    } catch {
      finish(null);
    }
  });
}

export function useYoutubeDurations(videoIds: string[]): Record<string, string> {
  const [durations, setDurations] = useState<Record<string, string>>({});
  const key = videoIds.filter(Boolean).join(',');

  useEffect(() => {
    let cancelled = false;
    const queue = Array.from(new Set(key.split(',').filter(Boolean)));
    if (queue.length === 0) return undefined;

    const results: Record<string, string> = {};
    let cursor = 0;

    const worker = async () => {
      while (!cancelled && cursor < queue.length) {
        const id = queue[cursor];
        cursor += 1;
        if (results[id]) continue;
        const value = await readDuration(id);
        if (cancelled) return;
        if (value) {
          results[id] = value;
          setDurations({ ...results });
        }
      }
    };

    const start = window.setTimeout(() => {
      void Promise.all([worker(), worker()]);
    }, 400);

    return () => {
      cancelled = true;
      window.clearTimeout(start);
    };
  }, [key]);

  return durations;
}