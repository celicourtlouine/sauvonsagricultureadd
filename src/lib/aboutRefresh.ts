const REFRESH_INTERVAL_MS = 30_000;

export function scheduleAboutRefresh(refresh: () => void): () => void {
  const timer = window.setInterval(refresh, REFRESH_INTERVAL_MS);
  const onVisibilityChange = () => {
    if (document.visibilityState === 'visible') refresh();
  };
  document.addEventListener('visibilitychange', onVisibilityChange);
  return () => {
    window.clearInterval(timer);
    document.removeEventListener('visibilitychange', onVisibilityChange);
  };
}
