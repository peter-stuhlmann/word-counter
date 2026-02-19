'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Dictionary } from '@/lib/i18n/dictionaries';

const CONSENT_COOKIE = 'analytics-consent';
const CONSENT_MAX_AGE = 60 * 60 * 24 * 365; // 1 year

type ConsentState = 'granted' | 'denied' | null;

function getConsent(): ConsentState {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(new RegExp(`(?:^|; )${CONSENT_COOKIE}=([^;]*)`));
  if (!match) return null;
  return match[1] === 'granted' ? 'granted' : 'denied';
}

function setConsentCookie(value: 'granted' | 'denied') {
  document.cookie = `${CONSENT_COOKIE}=${value};path=/;max-age=${CONSENT_MAX_AGE};samesite=lax`;
}

/** Removes GA cookies (_ga, _gid, _gat) when consent is denied/revoked */
function removeAnalyticsCookies() {
  const domain = window.location.hostname;
  const cookiesToRemove = ['_ga', '_gid', '_gat'];
  for (const name of cookiesToRemove) {
    document.cookie = `${name}=;path=/;max-age=0`;
    document.cookie = `${name}=;path=/;domain=${domain};max-age=0`;
    document.cookie = `${name}=;path=/;domain=.${domain};max-age=0`;
  }
}

interface CookieConsentProps {
  dict: Dictionary;
}

export default function CookieConsent({ dict }: CookieConsentProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Only show banner if user hasn't made a choice yet
    if (getConsent() === null) {
      setVisible(true);
    }
  }, []);

  const handleAccept = useCallback(() => {
    setConsentCookie('granted');
    setVisible(false);
    // Dispatch event so GoogleAnalytics component can react
    window.dispatchEvent(new CustomEvent('consent-update', { detail: 'granted' }));
  }, []);

  const handleDecline = useCallback(() => {
    setConsentCookie('denied');
    removeAnalyticsCookies();
    setVisible(false);
    window.dispatchEvent(new CustomEvent('consent-update', { detail: 'denied' }));
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 40 }}
          transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
          role="dialog"
          aria-label={dict.consent.title}
          className="fixed bottom-0 inset-x-0 z-50 p-4 sm:p-6"
        >
          <div className="max-w-2xl mx-auto glass-lg backdrop-blur-3xl rounded-2xl p-5 sm:p-6 flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <h2 className="text-sm font-semibold text-foreground">
                {dict.consent.title}
              </h2>
              <p className="text-xs sm:text-sm text-muted leading-relaxed">
                {dict.consent.description}
              </p>
            </div>
            <div className="flex items-center gap-3 self-end">
              <button
                onClick={handleDecline}
                className="px-4 py-2 rounded-xl text-sm font-medium text-muted hover:text-foreground hover:bg-surface-hover transition-colors duration-200 cursor-pointer"
              >
                {dict.consent.decline}
              </button>
              <button
                onClick={handleAccept}
                className="px-4 py-2 rounded-xl text-sm font-medium bg-accent text-white hover:brightness-110 transition-all duration-200 cursor-pointer"
              >
                {dict.consent.accept}
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Reopens the consent banner by clearing the cookie. Used by the footer link. */
export function revokeConsent() {
  document.cookie = `${CONSENT_COOKIE}=;path=/;max-age=0`;
  removeAnalyticsCookies();
  window.dispatchEvent(new CustomEvent('consent-update', { detail: 'revoked' }));
  // Reload to re-show banner and stop GA
  window.location.reload();
}
