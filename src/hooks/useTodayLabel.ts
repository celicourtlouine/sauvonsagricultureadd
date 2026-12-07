import { useEffect, useState } from 'react';
import { useLocale } from '@/hooks/useLocale';

export function formatTodayLabel(lang: 'fr' | 'en', date: Date = new Date()): string {
  const locale = lang === 'en' ? 'en-US' : 'fr-FR';
  const raw = new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}

const REFRESH_INTERVAL = 60 * 1000;

export default function useTodayLabel(): string {
  const { lang } = useLocale();
  const [today, setToday] = useState(() => new Date());

  useEffect(() => {
    const refresh = () => setToday(new Date());
    refresh();
    const intervalId = window.setInterval(refresh, REFRESH_INTERVAL);
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') refresh();
    };
    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('focus', handleVisibility);
    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('focus', handleVisibility);
    };
  }, []);

  return formatTodayLabel(lang, today);
}