export type SoundPreference = 'on' | 'off';

const STORAGE_KEY = 'agice.video-sound';

export function readSoundPreference(): SoundPreference | null {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    if (value === 'on' || value === 'off') return value;
    return null;
  } catch {
    return null;
  }
}

export function writeSoundPreference(value: SoundPreference): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, value);
  } catch {
    // ignore browsers that block local storage
  }
}