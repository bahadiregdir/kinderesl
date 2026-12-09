'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Cookie, X } from 'lucide-react';

export const COOKIE_CONSENT_STORAGE_KEY = 'kinderesl_cookie_consent';
export const COOKIE_CONSENT_UPDATED_EVENT = 'kinderesl:cookie-consent-updated';
export type CookieConsentChoice = 'accepted' | 'rejected';

declare global {
  interface Window {
    adsbygoogle?: unknown[] & { requestNonPersonalizedAds?: number };
  }
}

function applyConsentToGoogle(choice: CookieConsentChoice) {
  const granted = choice === 'accepted';
  try {
    if (typeof window.gtag === 'function') {
      window.gtag('consent', 'update', {
        ad_storage: granted ? 'granted' : 'denied',
        ad_user_data: granted ? 'granted' : 'denied',
        ad_personalization: granted ? 'granted' : 'denied',
        analytics_storage: granted ? 'granted' : 'denied',
      });
    }
    window.adsbygoogle = window.adsbygoogle || [];
    window.adsbygoogle.requestNonPersonalizedAds = granted ? 0 : 1;
  } catch {
    // Never break UI if gtag/adsbygoogle is blocked by an extension
  }
}

export function CookieConsentBanner() {
  const [open, setOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY);
      if (saved !== 'accepted' && saved !== 'rejected') {
        setOpen(true);
      }
    } catch {
      setOpen(true);
    }

    const handleReopen = () => {
      setDetailsOpen(false);
      setOpen(true);
    };
    window.addEventListener('kinderesl:open-cookie-settings', handleReopen);
    return () => window.removeEventListener('kinderesl:open-cookie-settings', handleReopen);
  }, []);

  function handleChoice(choice: CookieConsentChoice) {
    try {
      localStorage.setItem(COOKIE_CONSENT_STORAGE_KEY, choice);
    } catch {
      // Ignore storage quota errors
    }
    applyConsentToGoogle(choice);
    setOpen(false);
    setDetailsOpen(false);
    window.dispatchEvent(new CustomEvent(COOKIE_CONSENT_UPDATED_EVENT, { detail: { choice } }));
  }

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-label="Cookie preferences"
      className="fixed bottom-0 inset-x-0 md:bottom-3 md:inset-x-auto md:right-4 md:left-auto md:max-w-lg z-40 rounded-t-2xl md:rounded-2xl bg-white/95 backdrop-blur-md border-t md:border border-[#cde0e0] shadow-xl px-3.5 py-2.5 md:px-4 md:py-3 text-slate-800 animate-in fade-in slide-in-from-bottom-3 duration-300"
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-[11px] sm:text-xs leading-snug text-slate-700">
          <span className="inline-flex items-center gap-1 font-bold text-slate-900 mr-1">
            <Cookie className="w-3.5 h-3.5 text-[#2E6B6B] shrink-0" />
            Cookies:
          </span>
          We use essential storage plus optional analytics &amp; ads to keep KinderESL free.{' '}
          <button
            type="button"
            onClick={() => setDetailsOpen((prev) => !prev)}
            aria-expanded={detailsOpen}
            className="font-semibold text-[#2E6B6B] underline underline-offset-2 hover:text-[#225151]"
          >
            {detailsOpen ? 'Hide details' : 'Learn more'}
          </button>
        </p>
        <button
          type="button"
          aria-label="Close and reject optional cookies"
          onClick={() => handleChoice('rejected')}
          className="p-1 -mr-1 -mt-0.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {detailsOpen && (
        <div className="mt-2 pt-2 border-t border-slate-200/80 text-[11px] leading-relaxed text-slate-600">
          <p>
            Essential storage keeps your Lesson Pack &amp; My Classes working. Rejecting optional cookies keeps non-personalized ads enabled without tracking.
          </p>
          <div className="mt-1 flex items-center gap-2">
            <Link href="/cookie-policy" className="font-semibold text-[#2E6B6B] underline">
              Cookie Policy
            </Link>
            <span>·</span>
            <Link href="/privacy-request" className="font-semibold text-[#2E6B6B] underline">
              Delete My Data
            </Link>
          </div>
        </div>
      )}

      <div className="mt-2 flex items-center gap-2">
        <button
          type="button"
          onClick={() => handleChoice('rejected')}
          className="flex-1 px-3 py-1.5 md:py-2 rounded-xl border border-slate-300 bg-slate-100 hover:bg-slate-200 text-slate-900 text-xs font-bold transition-colors text-center"
        >
          Reject
        </button>
        <button
          type="button"
          onClick={() => handleChoice('accepted')}
          className="flex-1 px-3 py-1.5 md:py-2 rounded-xl border border-[#2E6B6B] bg-[#2E6B6B] hover:bg-[#225151] text-white text-xs font-bold transition-colors text-center"
        >
          Accept
        </button>
      </div>
    </div>
  );
}
