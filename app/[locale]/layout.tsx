import { notFound } from 'next/navigation';
import { cookies } from 'next/headers';
import { Geist, Geist_Mono } from 'next/font/google';
import { Noto_Sans_Arabic, Noto_Sans_Hebrew, Noto_Sans_SC } from 'next/font/google';
import { locales, isRtl } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n/dictionaries';
import type { Locale } from '@/lib/i18n/config';
import type { Metadata } from 'next';
import CookieConsent from '@/components/ui/CookieConsent';
import GoogleAnalytics from '@/components/ui/GoogleAnalytics';
import '@/app/globals.css';

const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin'] });
const geistMono = Geist_Mono({ variable: '--font-geist-mono', subsets: ['latin'] });
const notoArabic = Noto_Sans_Arabic({ variable: '--font-noto-arabic', subsets: ['arabic'] });
const notoHebrew = Noto_Sans_Hebrew({ variable: '--font-noto-hebrew', subsets: ['hebrew'] });
const notoSC = Noto_Sans_SC({ variable: '--font-noto-sc', subsets: ['latin'] });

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
  const dict = await getDictionary(typedLocale);

  const cookieStore = await cookies();
  const themeCookie = cookieStore.get('theme')?.value;
  const isDark = themeCookie === 'dark';

  // Fallback for first visit (no cookie): respect prefers-color-scheme
  const prefersScript = !themeCookie
    ? `(function(){try{if(window.matchMedia('(prefers-color-scheme:dark)').matches)document.documentElement.classList.add('dark')}catch(e){}})()`
    : undefined;

  return (
    <html lang={typedLocale} dir={dir} className={isDark ? 'dark' : ''} suppressHydrationWarning>
      <head>
        {prefersScript && <script dangerouslySetInnerHTML={{ __html: prefersScript }} />}
      </head>
      <body className={getFontClasses(typedLocale)}>
        {children}
        <CookieConsent dict={dict} />
        <GoogleAnalytics />
      </body>
    </html>
  );
}
