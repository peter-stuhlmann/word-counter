export const locales = ['de', 'en', 'es', 'fr', 'it', 'ru', 'zh', 'ar', 'he'] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = 'de';

export const rtlLocales: readonly Locale[] = ['ar', 'he'] as const;

export function isRtl(locale: Locale): boolean {
  return (rtlLocales as readonly string[]).includes(locale);
}

export const localeNames: Record<Locale, string> = {
  de: 'Deutsch',
  en: 'English',
  es: 'Español',
  fr: 'Français',
  it: 'Italiano',
  ru: 'Русский',
  zh: '中文',
  ar: 'العربية',
  he: 'עברית',
};

// Maps internal route slugs to translated slugs per locale.
export const pathTranslations: Record<string, Record<Locale, string>> = {
  impressum: {
    de: 'impressum',
    en: 'legal-notice',
    es: 'aviso-legal',
    fr: 'mentions-legales',
    it: 'note-legali',
    ru: 'pravovaya-informaciya',
    zh: 'fa-lv-sheng-ming',
    ar: 'إشعار-قانوني',
    he: 'הודעה-משפטית',
  },
  datenschutz: {
    de: 'datenschutz',
    en: 'privacy',
    es: 'privacidad',
    fr: 'confidentialite',
    it: 'privacy',
    ru: 'konfidencialnost',
    zh: 'yin-si-zheng-ce',
    ar: 'سياسة-الخصوصية',
    he: 'מדיניות-פרטיות',
  },
};

// Reverse lookup: given a locale and a translated slug, return the internal slug.
export function getInternalSlug(locale: Locale, translatedSlug: string): string | undefined {
  for (const [internalSlug, translations] of Object.entries(pathTranslations)) {
    if (translations[locale] === translatedSlug) {
      return internalSlug;
    }
  }
  return undefined;
}

// Forward lookup: given an internal slug and locale, return the translated slug.
export function getTranslatedSlug(internalSlug: string, locale: Locale): string | undefined {
  return pathTranslations[internalSlug]?.[locale];
}
