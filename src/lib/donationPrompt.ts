const DELAYS_MS = [3, 5, 10].map((minutes) => minutes * 60 * 1000);
const RETRY_MS = 1000;
const STATE_KEY = 'sla.donation.promptSchedule';

type PromptState = {
  shown: number;
  open: boolean;
  dueAt: number | null;
};

let fallbackState: PromptState | null = null;
let storageUnavailable = false;

function isPromptState(value: unknown): value is PromptState {
  if (!value || typeof value !== 'object') return false;
  const state = value as Record<string, unknown>;
  return (
    typeof state.shown === 'number' &&
    Number.isInteger(state.shown) &&
    state.shown >= 0 &&
    state.shown <= DELAYS_MS.length &&
    typeof state.open === 'boolean' &&
    (state.open
      ? state.shown > 0 && state.dueAt === null
      : state.shown === DELAYS_MS.length
        ? state.dueAt === null
        : typeof state.dueAt === 'number' && Number.isFinite(state.dueAt))
  );
}

export function scheduleDonationPrompt(show: () => void): { close: () => void; dispose: () => void } {
  let state: PromptState | null = null;
  try {
    const saved = window.sessionStorage.getItem(STATE_KEY);
    if (saved) {
      const parsed: unknown = JSON.parse(saved);
      if (isPromptState(parsed)) state = parsed;
      else console.error('État des rappels de don invalide.');
    } else if (storageUnavailable) {
      state = fallbackState;
    }
  } catch (error) {
    console.error('Stockage des rappels de don indisponible.', error);
    storageUnavailable = true;
    state = fallbackState;
  }

  state ??= { shown: 0, open: false, dueAt: Date.now() + DELAYS_MS[0] };
  let current = state;
  let timer: number | undefined;

  const save = () => {
    fallbackState = current;
    try {
      window.sessionStorage.setItem(STATE_KEY, JSON.stringify(current));
    } catch (error) {
      console.error('Impossible de mémoriser les rappels de don.', error);
      storageUnavailable = true;
    }
  };

  const check = () => {
    if (!current.open && current.dueAt === null) return;
    const remaining = current.open ? 0 : (current.dueAt ?? 0) - Date.now();
    if (remaining > 0) {
      timer = window.setTimeout(check, remaining);
      return;
    }
    if (document.visibilityState !== 'visible' || document.querySelector('dialog[open], [role="dialog"]')) {
      timer = window.setTimeout(check, RETRY_MS);
      return;
    }
    if (!current.open) {
      current = { shown: current.shown + 1, open: true, dueAt: null };
      save();
    }
    show();
  };

  save();
  timer = window.setTimeout(check, current.open ? 0 : Math.max(0, (current.dueAt ?? 0) - Date.now()));

  return {
    close: () => {
      if (!current.open) return;
      current = {
        shown: current.shown,
        open: false,
        dueAt: current.shown < DELAYS_MS.length ? Date.now() + DELAYS_MS[current.shown] : null,
      };
      save();
      if (current.dueAt !== null) timer = window.setTimeout(check, current.dueAt - Date.now());
    },
    dispose: () => window.clearTimeout(timer),
  };
}
