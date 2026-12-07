/**
 * Adresses de lecture des vidéos YouTube.
 *
 * L'embed est construit ici pour rester identique partout dans le site.
 * Deux réglages comptent pour éviter l'« Erreur 153 » signalée par certains
 * lecteurs :
 *  - le domaine classique `www.youtube.com/embed` est mieux accepté que
 *    `youtube-nocookie.com` lorsque la page est affichée dans un cadre ;
 *  - on transmet systématiquement l'`origin` réel de la page, car l'API du
 *    lecteur (enablejsapi) refuse de démarrer sans lui.
 */

export const YOUTUBE_WATCH_BASE = 'https://www.youtube.com/watch?v=';

interface EmbedOptions {
  autoplay?: boolean;
  muted?: boolean;
  controls?: boolean;
  modestBranding?: boolean;
}

export function youtubeWatchUrl(youtubeId: string): string {
  return `${YOUTUBE_WATCH_BASE}${youtubeId}`;
}

/** Origine réelle de la page, sans chemin ni paramètres. */
function resolveOrigin(): string | null {
  if (typeof window === 'undefined' || !window.location) return null;
  const { protocol, host } = window.location;
  if (!host) return null;
  if (protocol !== 'http:' && protocol !== 'https:') return null;
  return `${protocol}//${host}`;
}

export function youtubeEmbedUrl(youtubeId: string, options: EmbedOptions = {}): string {
  const { autoplay = false, muted = false, controls = true, modestBranding = true } = options;
  const params = new URLSearchParams({
    autoplay: autoplay ? '1' : '0',
    mute: muted ? '1' : '0',
    rel: '0',
    playsinline: '1',
    enablejsapi: '1',
    iv_load_policy: '3',
  });
  const origin = resolveOrigin();
  if (origin) params.set('origin', origin);
  if (!controls) params.set('controls', '0');
  if (modestBranding) params.set('modestbranding', '1');
  return `https://www.youtube.com/embed/${youtubeId}?${params.toString()}`;
}

export function youtubeThumbUrl(youtubeId: string): string {
  return `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`;
}