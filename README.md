# WordCountr

A free, fast word and character counter built with Next.js 16 — featuring real-time text analysis, glassmorphism UI, 9 languages, and GDPR-compliant analytics.

**[Live Demo](https://wordcountr.de)** (coming soon)

## Features

- **Real-time text analysis** — words, characters (with/without spaces), sentences, paragraphs, reading time
- **Text selection stats** — select a portion of text to see isolated metrics
- **Cursor position** — line and column indicator while editing
- **9 languages** — German (default), English, Spanish, French, Italian, Russian, Chinese, Arabic, Hebrew
- **RTL support** — full right-to-left layout for Arabic and Hebrew with native fonts (Noto Sans Arabic/Hebrew)
- **Dark/Light theme** — cookie-based, loaded server-side to prevent FOUC
- **GDPR-compliant analytics** — Google Analytics loads only after explicit opt-in via cookie consent banner
- **Glassmorphism design** — backdrop blur, glass panels, noise textures, mesh gradient backgrounds
- **Animated UI** — Framer Motion transitions with staggered stat card reveals and animated value changes

## Tech Stack

| Category | Technology |
|---|---|
| Framework | Next.js 16 (App Router, Server Components) |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS v4, CSS custom properties |
| Animations | Framer Motion |
| Fonts | Geist Sans/Mono, Noto Sans Arabic/Hebrew/SC |
| Analytics | Google Analytics 4 (GDPR opt-in) |

## Project Structure

```
word-counter/
├── app/
│   ├── [locale]/          # Localized routes (de, en, es, fr, it, ru, zh, ar, he)
│   │   ├── layout.tsx     # Server-side theme + font loading
│   │   └── page.tsx       # Home page with TextAnalyzer
│   ├── globals.css        # Design tokens, glass styles, mesh gradients
│   └── layout.tsx         # Root layout
├── components/
│   ├── features/
│   │   └── TextAnalyzer.tsx    # Main text analysis component
│   └── ui/
│       ├── CookieConsent.tsx       # GDPR consent banner
│       ├── CookieSettingsLink.tsx  # Footer link to revoke consent
│       ├── GoogleAnalytics.tsx     # Conditional GA4 script loader
│       ├── LanguageSwitcher.tsx    # Locale dropdown
│       └── ThemeToggle.tsx         # Dark/light toggle
├── dictionaries/          # Translation JSON files (9 locales)
├── hooks/
│   └── useTextAnalysis.ts # Text metrics calculation hook
└── lib/
    └── i18n/
        ├── config.ts      # Locales, RTL config, path translations
        └── dictionaries.ts # Dictionary loader
```

## Getting Started

```bash
# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
# Add your GA Measurement ID: NEXT_PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXXXXX

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — redirects to `/de` by default.

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server (Turbopack) |
| `npm run build` | Create optimized production build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |

## Environment Variables

| Variable | Description | Required |
|---|---|---|
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | Google Analytics 4 Measurement ID | No (analytics disabled without it) |

## Cookie Consent (GDPR)

Analytics tracking is strictly opt-in:

1. No GA scripts are loaded until the user clicks "Accept"
2. Declining removes any existing GA cookies (`_ga`, `_gid`, `_gat`)
3. Consent is stored in `analytics-consent` cookie (1 year)
4. Users can revoke consent anytime via the "Cookie Settings" link in the footer

## i18n

Translations live in `dictionaries/*.json`. The default locale is `de` (German). RTL locales (`ar`, `he`) automatically switch layout direction and load appropriate fonts.

Supported locales: `de` `en` `es` `fr` `it` `ru` `zh` `ar` `he`

## License

[MIT](LICENSE) — Peter R. Stuhlmann
