'use client';

import Script from 'next/script';
import { useState, useEffect } from 'react';

const GA_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

function getConsent(): boolean {
  if (typeof document === 'undefined') return false;
  return document.cookie.includes('analytics-consent=granted');
}

export default function GoogleAnalytics() {
  const [consented, setConsented] = useState(false);

  useEffect(() => {
    setConsented(getConsent());

    function handleConsentUpdate(e: Event) {
      const detail = (e as CustomEvent).detail;
      setConsented(detail === 'granted');
    }

    window.addEventListener('consent-update', handleConsentUpdate);
    return () => window.removeEventListener('consent-update', handleConsentUpdate);
  }, []);

  if (!GA_ID || !consented) return null;

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
        strategy="afterInteractive"
      />
      <Script id="ga-init" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${GA_ID}', {
            anonymize_ip: true,
            cookie_flags: 'SameSite=Lax;Secure'
          });
        `}
      </Script>
    </>
  );
}
