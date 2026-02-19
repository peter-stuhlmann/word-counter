# i18n Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Add full i18n support with 9 locales (de default, en, es, fr, it, ru, zh, ar RTL, he RTL) to the Next.js 16 word counter app using a custom zero-dependency solution.

**Architecture:** Middleware detects browser language and redirects to locale-prefixed routes. `app/[locale]/` dynamic segment serves all pages. JSON dictionaries loaded server-side via `getDictionary()`. RTL handled via `dir` attribute and Tailwind logical properties. Translated URL paths mapped in middleware.

**Tech Stack:** Next.js 16 App Router, TypeScript, Tailwind CSS v4, next/font (Noto Sans Arabic/Hebrew/SC)

---

### Task 1: i18n Configuration Module

**Files:**
- Create: `lib/i18n/config.ts`

**Step 1: Create the i18n config with all types and mappings**

```typescript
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
  es: 'Espanol',
  fr: 'Francais',
  it: 'Italiano',
  ru: 'Русский',
  zh: '中文',
  ar: 'العربية',
  he: 'עברית',
};

// Maps internal route slugs to translated slugs per locale.
// Internal slugs are the keys used in the filesystem (app/[locale]/[slug]).
// Only pages that exist need entries here. Add new pages as they are built.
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
```

**Step 2: Verify TypeScript compiles**

Run: `cd word-counter && npx tsc --noEmit`
Expected: No errors

**Step 3: Commit**

```
git add lib/i18n/config.ts
git commit -m "feat(i18n): add locale config with types, RTL support, and path translations"
```

---

### Task 2: Dictionary Type System

**Files:**
- Create: `dictionaries/de.json`
- Create: `lib/i18n/dictionaries.ts`

**Step 1: Create the German source-of-truth dictionary**

`dictionaries/de.json`:
```json
{
  "meta": {
    "title": "Wort- & Zeichenzahler",
    "description": "Kostenloses Online-Tool zum Zahlen von Wortern, Zeichen und zur Textanalyse."
  },
  "common": {
    "appName": "WordCountr",
    "language": "Sprache",
    "toggleTheme": "Design umschalten",
    "backToHome": "Zuruck zur Startseite"
  },
  "counter": {
    "placeholder": "Beginne hier zu tippen oder fuge deinen Text ein...",
    "words": "Worter",
    "characters": "Zeichen",
    "charactersNoSpaces": "Zeichen (ohne Leerzeichen)",
    "sentences": "Satze",
    "paragraphs": "Absatze",
    "readingTime": "Lesezeit"
  },
  "nav": {
    "home": "Startseite",
    "legal": "Impressum",
    "privacy": "Datenschutz"
  },
  "footer": {
    "legal": "Impressum",
    "privacy": "Datenschutzerkl\u00e4rung",
    "allRightsReserved": "Alle Rechte vorbehalten"
  },
  "notFound": {
    "title": "Seite nicht gefunden",
    "description": "Die angeforderte Seite existiert nicht.",
    "backHome": "Zur Startseite"
  }
}
```

**Step 2: Create the dictionary loader with types**

`lib/i18n/dictionaries.ts`:
```typescript
import type { Locale } from './config';

// Type is derived from the German dictionary (source of truth).
// All other dictionaries must match this shape.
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
  const module = await importFn();
  return module.default;
}
```

**Step 3: Verify TypeScript compiles**

Run: `cd word-counter && npx tsc --noEmit`
Expected: Errors about missing dictionary JSON files (en.json, es.json, etc.) - that is expected and will be resolved in Task 3.

**Step 4: Commit**

```
git add dictionaries/de.json lib/i18n/dictionaries.ts
git commit -m "feat(i18n): add German dictionary and type-safe dictionary loader"
```

---

### Task 3: All Remaining Dictionaries

**Files:**
- Create: `dictionaries/en.json`
- Create: `dictionaries/es.json`
- Create: `dictionaries/fr.json`
- Create: `dictionaries/it.json`
- Create: `dictionaries/ru.json`
- Create: `dictionaries/zh.json`
- Create: `dictionaries/ar.json`
- Create: `dictionaries/he.json`

**Step 1: Create all 8 remaining dictionary files**

Each file must have the exact same keys as `de.json` with translated values. Use proper native translations (not transliterations).

Key notes:
- Arabic and Hebrew text must be actual RTL script
- Russian must use Cyrillic
- Chinese must use Simplified Chinese characters
- All JSON must be valid and match the `Dictionary` type

**Step 2: Verify TypeScript compiles with all dictionaries**

Run: `cd word-counter && npx tsc --noEmit`
Expected: No errors

**Step 3: Commit**

```
git add dictionaries/
git commit -m "feat(i18n): add all 8 translation dictionaries"
```

---

### Task 4: Middleware for Locale Detection and Routing

**Files:**
- Create: `middleware.ts` (project root, next to `next.config.ts`)

**Step 1: Create the middleware**

`middleware.ts`:
```typescript
import { NextRequest, NextResponse } from 'next/server';
import { locales, defaultLocale, getInternalSlug } from './lib/i18n/config';
import type { Locale } from './lib/i18n/config';

function getLocaleFromHeaders(request: NextRequest): Locale {
  const acceptLanguage = request.headers.get('accept-language');
  if (!acceptLanguage) return defaultLocale;

  // Parse Accept-Language header, e.g. "en-US,en;q=0.9,de;q=0.8"
  const preferred = acceptLanguage
    .split(',')
    .map((lang) => {
      const [code, q] = lang.trim().split(';q=');
      return { code: code.split('-')[0].toLowerCase(), quality: q ? parseFloat(q) : 1 };
    })
    .sort((a, b) => b.quality - a.quality);

  for (const { code } of preferred) {
    const match = locales.find((l) => l === code);
    if (match) return match;
  }

  return defaultLocale;
}

function pathnameHasLocale(pathname: string): boolean {
  return locales.some(
    (locale) => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`
  );
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip static files and API routes
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.includes('.') // static files like favicon.ico
  ) {
    return NextResponse.next();
  }

  // No locale in path -> detect and redirect
  if (!pathnameHasLocale(pathname)) {
    const locale = getLocaleFromHeaders(request);
    const url = request.nextUrl.clone();
    url.pathname = `/${locale}${pathname === '/' ? '' : pathname}`;
    return NextResponse.redirect(url);
  }

  // Extract locale and remaining path
  const segments = pathname.split('/');
  const locale = segments[1] as Locale;
  const slug = segments[2]; // e.g. "legal-notice" in /en/legal-notice

  // If there's a slug, check if it's a translated path that needs rewriting
  if (slug) {
    const internalSlug = getInternalSlug(locale, slug);
    if (internalSlug && internalSlug !== slug) {
      // Rewrite to internal path: /en/legal-notice -> /en/impressum (internal)
      const url = request.nextUrl.clone();
      url.pathname = `/${locale}/${internalSlug}`;
      return NextResponse.rewrite(url);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next|api|.*\\..*).*)'],
};
```

**Step 2: Verify TypeScript compiles**

Run: `cd word-counter && npx tsc --noEmit`
Expected: No errors

**Step 3: Commit**

```
git add middleware.ts
git commit -m "feat(i18n): add middleware for locale detection, redirect, and path rewriting"
```

---

### Task 5: Restructure App to `[locale]` Dynamic Segment

**Files:**
- Create: `app/[locale]/layout.tsx`
- Create: `app/[locale]/page.tsx`
- Modify: `app/layout.tsx` (strip to minimal root)
- Delete: `app/page.tsx` (moved to `app/[locale]/page.tsx`)

**Step 1: Create the locale layout with RTL and font support**

`app/[locale]/layout.tsx`:
```typescript
import { notFound } from 'next/navigation';
import { locales, isRtl } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n/dictionaries';
import type { Locale } from '@/lib/i18n/config';
import type { Metadata } from 'next';

interface LocaleLayoutProps {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}

export async function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!locales.includes(locale as Locale)) return {};
  const dict = await getDictionary(locale as Locale);
  return {
    title: dict.meta.title,
    description: dict.meta.description,
  };
}

export default async function LocaleLayout({ children, params }: LocaleLayoutProps) {
  const { locale } = await params;

  if (!locales.includes(locale as Locale)) {
    notFound();
  }

  const typedLocale = locale as Locale;
  const dir = isRtl(typedLocale) ? 'rtl' : 'ltr';

  return (
    <html lang={typedLocale} dir={dir}>
      <body>{children}</body>
    </html>
  );
}
```

**Step 2: Create the locale home page**

`app/[locale]/page.tsx`:
```typescript
import { getDictionary } from '@/lib/i18n/dictionaries';
import type { Locale } from '@/lib/i18n/config';

interface HomeProps {
  params: Promise<{ locale: string }>;
}

export default async function Home({ params }: HomeProps) {
  const { locale } = await params;
  const dict = await getDictionary(locale as Locale);

  return (
    <main>
      <h1>{dict.meta.title}</h1>
      <p>{dict.meta.description}</p>
    </main>
  );
}
```

**Step 3: Reduce root layout to minimal shell**

`app/layout.tsx` becomes a passthrough (no `<html>` or `<body>` - those are in `[locale]/layout.tsx`):
```typescript
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
```

Note: `globals.css` import moves to `app/[locale]/layout.tsx`.

**Step 4: Delete `app/page.tsx`**

This file is replaced by `app/[locale]/page.tsx`.

**Step 5: Verify the dev server starts**

Run: `cd word-counter && npm run dev`
Test: Visit `http://localhost:3000` - should redirect to `/de/`
Test: Visit `http://localhost:3000/en` - should show English title

**Step 6: Commit**

```
git add app/
git commit -m "feat(i18n): restructure app to [locale] dynamic segment with RTL support"
```

---

### Task 6: Font Configuration for All Scripts

**Files:**
- Modify: `app/[locale]/layout.tsx`

**Step 1: Add conditional font loading**

Update `app/[locale]/layout.tsx` to import and conditionally apply fonts:

```typescript
import { Geist, Geist_Mono } from 'next/font/google';
import { Noto_Sans_Arabic, Noto_Sans_Hebrew, Noto_Sans_SC } from 'next/font/google';
import '@/app/globals.css';

const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin'] });
const geistMono = Geist_Mono({ variable: '--font-geist-mono', subsets: ['latin'] });
const notoArabic = Noto_Sans_Arabic({ variable: '--font-noto-arabic', subsets: ['arabic'] });
const notoHebrew = Noto_Sans_Hebrew({ variable: '--font-noto-hebrew', subsets: ['hebrew'] });
const notoSC = Noto_Sans_SC({ variable: '--font-noto-sc', subsets: ['chinese-simplified'] });

function getFontClasses(locale: Locale): string {
  const base = `${geistMono.variable} antialiased`;
  switch (locale) {
    case 'ar':
      return `${notoArabic.variable} ${base} font-[family-name:var(--font-noto-arabic)]`;
    case 'he':
      return `${notoHebrew.variable} ${base} font-[family-name:var(--font-noto-hebrew)]`;
    case 'zh':
      return `${notoSC.variable} ${geistSans.variable} ${base} font-[family-name:var(--font-noto-sc)]`;
    default:
      return `${geistSans.variable} ${base} font-[family-name:var(--font-geist-sans)]`;
  }
}
```

Apply in the layout's `<body className={getFontClasses(typedLocale)}>`.

**Step 2: Verify dev server with different locales**

Run: `cd word-counter && npm run dev`
Test: `/ar` should show Arabic font, `/zh` should show Chinese font

**Step 3: Commit**

```
git add app/[locale]/layout.tsx
git commit -m "feat(i18n): add conditional font loading for Arabic, Hebrew, Chinese"
```

---

### Task 7: Build Verification

**Step 1: Run TypeScript check**

Run: `cd word-counter && npx tsc --noEmit`
Expected: No errors

**Step 2: Run linter**

Run: `cd word-counter && npm run lint`
Expected: No errors (or only warnings)

**Step 3: Run production build**

Run: `cd word-counter && npm run build`
Expected: Build succeeds. All 9 locale variants pre-rendered.

**Step 4: Commit any fixes**

If build/lint required fixes, commit them:
```
git commit -m "fix(i18n): resolve build/lint issues"
```

---

## Summary of Files Created/Modified

| Action | Path |
|--------|------|
| Create | `lib/i18n/config.ts` |
| Create | `lib/i18n/dictionaries.ts` |
| Create | `dictionaries/de.json` |
| Create | `dictionaries/en.json` |
| Create | `dictionaries/es.json` |
| Create | `dictionaries/fr.json` |
| Create | `dictionaries/it.json` |
| Create | `dictionaries/ru.json` |
| Create | `dictionaries/zh.json` |
| Create | `dictionaries/ar.json` |
| Create | `dictionaries/he.json` |
| Create | `middleware.ts` |
| Create | `app/[locale]/layout.tsx` |
| Create | `app/[locale]/page.tsx` |
| Modify | `app/layout.tsx` |
| Delete | `app/page.tsx` |
