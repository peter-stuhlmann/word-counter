'use client';

import { revokeConsent } from '@/components/ui/CookieConsent';

interface CookieSettingsLinkProps {
  label: string;
}

export default function CookieSettingsLink({ label }: CookieSettingsLinkProps) {
  return (
    <button
      onClick={revokeConsent}
      className="hover:text-foreground transition-colors duration-200 cursor-pointer"
    >
      {label}
    </button>
  );
}
