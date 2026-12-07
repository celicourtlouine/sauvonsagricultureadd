import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { writeSoundPreference } from '@/lib/videoSoundPreference';

interface Args {
  iframeRef: RefObject<HTMLIFrameElement | null>;
  videoKey: string;
  startMuted: boolean;
}

/** Codes d'erreur envoyés par le lecteur YouTube (vidéo bloquée, retirée, non intégrable…). */
const PLAYER_ERROR_CODES = new Set([2, 5, 100, 101, 150, 153]);

const readErrorCode = (payload: unknown): number | null => {
  if (!payload || typeof payload !== 'object') return null;
  const record = payload as { event?: unknown; info?: unknown };
  if (record.event !== 'onError') return null;
  if (typeof record.info === 'number') return record.info;
  if (typeof record.info === 'string') {
    const parsed = Number.parseInt(record.info, 10);
    return Number.isNaN(parsed) ? null : parsed;
  }
  return null;
};

/** État de lecture envoyé par le lecteur : -1 (non démarré), 0 (fin), 1 (lecture), 2 (pause), 3/5 (attente). */
const readPlayerState = (payload: unknown): number | null => {
  if (!payload || typeof payload !== 'object') return null;
  const record = payload as { event?: unknown; info?: unknown };
  const toNumber = (value: unknown): number | null => {
    if (typeof value === 'number') return value;
    if (typeof value === 'string') {
      const parsed = Number.parseInt(value, 10);
      return Number.isNaN(parsed) ? null : parsed;
    }
    return null;
  };
  if (record.event === 'onStateChange') return toNumber(record.info);
  const info = record.info as { playerState?: unknown } | undefined;
  return toNumber(info?.playerState);
};

/**
 * Pilote la lecture d'un embed YouTube : démarrage, repli en sourdine si le
 * navigateur bloque l'autoplay avec son, et détection des vidéos que YouTube
 * refuse de lire dans un cadre (erreurs 101, 150, 153).
 */
export default function useYoutubeAudio({ iframeRef, videoKey, startMuted }: Args) {
  const playingRef = useRef(false);
  const [needsSound, setNeedsSound] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const [playerState, setPlayerState] = useState<number | null>(null);

  const post = useCallback(
    (payload: Record<string, unknown>) => {
      iframeRef.current?.contentWindow?.postMessage(JSON.stringify(payload), '*');
    },
    [iframeRef],
  );

  const sendCommand = useCallback(
    (func: string, args: unknown[] = []) => {
      post({ event: 'command', func, args });
    },
    [post],
  );

  const enableSound = useCallback(() => {
    sendCommand('unMute');
    sendCommand('setVolume', [100]);
    writeSoundPreference('on');
    setNeedsSound(false);
  }, [sendCommand]);

  useEffect(() => {
    if (!videoKey) return undefined;
    let cancelled = false;
    playingRef.current = false;
    setNeedsSound(false);
    setUnavailable(false);
    setPlayerState(null);

    const handleMessage = (event: MessageEvent) => {
      if (!event.origin.includes('youtube')) return;
      try {
        const data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
        const state = data?.info?.playerState;
        if (typeof state === 'number' && state === 1) playingRef.current = true;
        const nextState = readPlayerState(data);
        if (nextState !== null) setPlayerState(nextState);
        const errorCode = readErrorCode(data);
        if (errorCode !== null && PLAYER_ERROR_CODES.has(errorCode)) {
          setUnavailable(true);
        }
      } catch {
        // message illisible : on ignore
      }
    };

    const start = () => {
      if (cancelled) return;
      post({ event: 'listening', id: videoKey, channel: 'widget' });
      if (startMuted) {
        sendCommand('mute');
      } else {
        sendCommand('unMute');
        sendCommand('setVolume', [100]);
      }
      // Désactivé : les vidéos se jouent manuellement
      // sendCommand('playVideo');
    };

    const frame = iframeRef.current;
    window.addEventListener('message', handleMessage);
    frame?.addEventListener('load', start);
    start();

    // Désactivé : les nudges pour relancer la vidéo ne sont plus nécessaires
    // const nudges = [400, 900].map((delay) =>
    //   window.setTimeout(() => {
    //     if (!cancelled) sendCommand('playVideo');
    //   }, delay),
    // );

    // Désactivé : le fallback pour jouer la vidéo en sourdine n'est plus nécessaire
    // const fallback = window.setTimeout(() => {
    //   if (cancelled || startMuted || playingRef.current) return;
    //   sendCommand('mute');
    //   sendCommand('playVideo');
    //   setNeedsSound(true);
    // }, 1800);

    return () => {
      cancelled = true;
      // nudges.forEach((timer) => window.clearTimeout(timer));
      // window.clearTimeout(fallback);
      window.removeEventListener('message', handleMessage);
      frame?.removeEventListener('load', start);
    };
  }, [videoKey, startMuted, iframeRef, post, sendCommand]);

  return { needsSound, enableSound, unavailable, playerState, sendCommand };
}