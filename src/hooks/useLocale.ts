import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

export type Lang = 'fr' | 'en';

export type LocalizedText = {
  fr: string;
  en: string;
};

export function useLocale() {
  const { t, i18n } = useTranslation();
  const lang: Lang = i18n.language && i18n.language.toLowerCase().startsWith('en') ? 'en' : 'fr';

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const tr = (value: LocalizedText): string => value[lang];

  const setLang = (next: Lang) => {
    i18n.changeLanguage(next);
  };

  return { t, lang, tr, setLang };
}