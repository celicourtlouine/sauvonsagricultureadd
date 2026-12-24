const DELAY_MS = 3 * 60 * 1000;
const RETRY_MS = 1000;
const START_KEY = 'sla.donation.visitStart';
const SHOWN_KEY = 'sla.donation.autoShown';

let fallbackStart = 0;
let fallbackShown = false;

export function scheduleDonationPrompt(show: () => void): () => void {
  let start = Date.now();
  let shown = false;

  try {
    const savedStart = window.sessionStorage.getItem(START_KEY);
    const parsedStart = Number(savedStart);
    if (savedStart && Number.isFinite(parsedStart) && parsedStart > 0 && parsedStart <= start) {
      start = parsedStart;
    } else {
      if (savedStart) console.error('Horodatage de visite pour le don invalide.');
      window.sessionStorage.setItem(START_KEY, String(start));
    }
    shown = window.sessionStorage.getItem(SHOWN_KEY) === '1';
  } catch (error) {
    console.error('Stockage de la visite pour le don indisponible.', error);
    if (!fallbackStart) fallbackStart = start;
    start = fallbackStart;
    shown = fallbackShown;
  }

  if (shown) return () => {};

  let timer: number;
  const showWhenReady = () => {
    const remaining = start + DELAY_MS - Date.now();
    if (remaining > 0) {
      timer = window.setTimeout(showWhenReady, remaining);
      return;
    }
    if (document.visibilityState !== 'visible') {
      timer = window.setTimeout(showWhenReady, RETRY_MS);
      return;
    }

    const existingDialog = document.querySelector('dialog[open], [role="dialog"]');
    if (existingDialog && !existingDialog.querySelector('#donate-dialog-title')) {
      timer = window.setTimeout(showWhenReady, RETRY_MS);
      return;
    }

    fallbackShown = true;
    try {
      window.sessionStorage.setItem(SHOWN_KEY, '1');
    } catch (error) {
      console.error('Impossible de mémoriser l’affichage du don.', error);
    }
    if (!existingDialog) show();
  };

  timer = window.setTimeout(showWhenReady, Math.max(0, start + DELAY_MS - Date.now()));
  return () => window.clearTimeout(timer);
}
