import { getDictionary } from '@/lib/i18n/dictionaries';
import type { Locale } from '@/lib/i18n/config';
import TextAnalyzer from '@/components/features/TextAnalyzer';
import LanguageSwitcher from '@/components/ui/LanguageSwitcher';
import ThemeToggle from '@/components/ui/ThemeToggle';
import CookieSettingsLink from '@/components/ui/CookieSettingsLink';

interface HomeProps {
  params: Promise<{ locale: string }>;
}

export default async function Home({ params }: HomeProps) {
  const { locale } = await params;
  const dict = await getDictionary(locale as Locale);

  return (
    <div className="min-h-dvh flex flex-col">
      <header className="w-full px-4 sm:px-6 py-4">
        <nav className="max-w-2xl mx-auto flex items-center justify-between" aria-label="Main">
          <span className="text-lg font-semibold tracking-tight text-foreground">
            {dict.common.appName}
          </span>
          <div className="flex items-center gap-2">
            <LanguageSwitcher currentLocale={locale as Locale} label={dict.common.language} />
            <ThemeToggle label={dict.common.toggleTheme} />
          </div>
        </nav>
      </header>

      <main className="flex-1 w-full px-4 sm:px-6 pb-8 sm:pb-12">
        <div className="max-w-2xl mx-auto flex flex-col gap-6 sm:gap-8">
          <section className="flex flex-col gap-2">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              {dict.meta.title}
            </h1>
            <p className="text-sm sm:text-base text-muted leading-relaxed">
              {dict.meta.description}
            </p>
          </section>

          <TextAnalyzer dict={dict} />
        </div>
      </main>

      <footer className="w-full px-4 sm:px-6 py-6 border-t border-border-subtle">
        <div className="max-w-2xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted">
          <span>&copy; {new Date().getFullYear()} <a href="https://peter-stuhlmann-webentwicklung.de" target="_blank" rel="noopener noreferrer" className="hover:text-foreground transition-colors duration-200">Peter R. Stuhlmann Webentwicklung</a>. {dict.footer.allRightsReserved}</span>
          <div className="flex items-center gap-4">
            <a href="https://peter-stuhlmann-webentwicklung.de/impressum" target="_blank" rel="noopener noreferrer" className="hover:text-foreground transition-colors duration-200">{dict.footer.legal}</a>
            <a href="https://peter-stuhlmann-webentwicklung.de/datenschutzerklaerung" target="_blank" rel="noopener noreferrer" className="hover:text-foreground transition-colors duration-200">{dict.footer.privacy}</a>
            <CookieSettingsLink label={dict.consent.revoke} />
          </div>
        </div>
      </footer>
    </div>
  );
}
