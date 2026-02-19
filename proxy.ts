import { NextRequest, NextResponse } from 'next/server';
import { locales, defaultLocale, getInternalSlug } from './lib/i18n/config';
import type { Locale } from './lib/i18n/config';

function getLocaleFromHeaders(request: NextRequest): Locale {
  const acceptLanguage = request.headers.get('accept-language');
  if (!acceptLanguage) return defaultLocale;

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

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.includes('.')
  ) {
    return NextResponse.next();
  }

  if (!pathnameHasLocale(pathname)) {
    const locale = getLocaleFromHeaders(request);
    const url = request.nextUrl.clone();
    url.pathname = `/${locale}${pathname === '/' ? '' : pathname}`;
    return NextResponse.redirect(url);
  }

  const segments = pathname.split('/');
  const locale = segments[1] as Locale;
  const slug = segments[2];

  if (slug) {
    const internalSlug = getInternalSlug(locale, slug);
    if (internalSlug && internalSlug !== slug) {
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
