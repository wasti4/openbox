import { LanguageCode } from '../types/curriculum';
import { LocaleBundle } from '../types/locale';

const cache = new Map<LanguageCode, Promise<LocaleBundle>>();

const loaders: Record<LanguageCode, () => Promise<{ default: LocaleBundle }>> = {
  en: () => import('./locales/en'),
  ru: () => import('./locales/ru'),
  zh: () => import('./locales/zh'),
  es: () => import('./locales/es'),
  ja: () => import('./locales/ja'),
};

export function loadLocale(lang: LanguageCode): Promise<LocaleBundle> {
  const existing = cache.get(lang);
  if (existing) return existing;
  const promise = loaders[lang]().then((mod) => mod.default);
  cache.set(lang, promise);
  return promise;
}
