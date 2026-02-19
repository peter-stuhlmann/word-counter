'use client';

import { useState, useRef, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { locales, localeNames } from '@/lib/i18n/config';
import type { Locale } from '@/lib/i18n/config';

interface LanguageSwitcherProps {
  currentLocale: Locale;
  label: string;
}

export default function LanguageSwitcher({ currentLocale, label }: LanguageSwitcherProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  function getLocaleHref(locale: Locale): string {
    const segments = pathname.split('/');
    segments[1] = locale;
    return segments.join('/') || `/${locale}`;
  }

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        aria-label={label}
        aria-expanded={open}
        className="glass backdrop-blur-xl rounded-xl px-3 py-2 text-sm font-medium text-foreground hover:bg-surface-hover transition-colors duration-200 flex items-center gap-2 cursor-pointer"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="10" />
          <path d="M2 12h20" />
          <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
        </svg>
        <span className="hidden sm:inline">{localeNames[currentLocale]}</span>
        <span className="sm:hidden uppercase">{currentLocale}</span>
      </button>

      {open && (
        <div className="absolute end-0 top-full mt-2 glass-lg backdrop-blur-3xl rounded-xl p-1.5 min-w-44 z-50">
          {locales.map((locale) => (
            <a
              key={locale}
              href={getLocaleHref(locale)}
              onClick={() => setOpen(false)}
              className={`block w-full text-start px-3 py-2 rounded-lg text-sm transition-colors duration-150 ${
                locale === currentLocale
                  ? 'bg-accent-soft text-accent font-medium'
                  : 'text-foreground hover:bg-surface-hover'
              }`}
            >
              {localeNames[locale]}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
