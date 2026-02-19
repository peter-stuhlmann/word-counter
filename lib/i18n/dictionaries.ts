import type { Locale } from './config';

type DictionaryModule = { default: Dictionary };

export type Dictionary = typeof import('../../dictionaries/de.json');

const dictionaryImports: Record<Locale, () => Promise<DictionaryModule>> = {
  de: () => import('../../dictionaries/de.json') as Promise<DictionaryModule>,
  en: () => import('../../dictionaries/en.json') as Promise<DictionaryModule>,
  es: () => import('../../dictionaries/es.json') as Promise<DictionaryModule>,
  fr: () => import('../../dictionaries/fr.json') as Promise<DictionaryModule>,
  it: () => import('../../dictionaries/it.json') as Promise<DictionaryModule>,
  ru: () => import('../../dictionaries/ru.json') as Promise<DictionaryModule>,
  zh: () => import('../../dictionaries/zh.json') as Promise<DictionaryModule>,
  ar: () => import('../../dictionaries/ar.json') as Promise<DictionaryModule>,
  he: () => import('../../dictionaries/he.json') as Promise<DictionaryModule>,
};

export async function getDictionary(locale: Locale): Promise<Dictionary> {
  const importFn = dictionaryImports[locale];
  const dict = await importFn();
  return dict.default;
}
