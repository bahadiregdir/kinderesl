'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Cookie, ShieldCheck, X } from 'lucide-react';

export const COOKIE_CONSENT_STORAGE_KEY = 'kinderesl_cookie_consent';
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

  useEffect(() => {
    try {
      const saved = localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY);
      if (saved !== 'accepted' && saved !== 'rejected') {
        setOpen(true);
      }
    } catch {
      setOpen(true);
    }

    const handleReopen = () => setOpen(true);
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
  }

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-label="Cookie preferences"
      className="fixed bottom-4 left-4 right-4 sm:right-auto sm:max-w-md z-40 rounded-2xl bg-white/95 backdrop-blur-md border border-[#cde0e0] shadow-xl p-4 sm:p-5 text-slate-800 animate-in fade-in slide-in-from-bottom-3 duration-300"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
          <span className="w-7 h-7 rounded-lg bg-[#F0F7F7] border border-[#d0e3e3] flex items-center justify-center text-[#2E6B6B] shrink-0">
            <Cookie className="w-4 h-4" />
          </span>
          <span>Cookies &amp; Privacy</span>
        </div>
        <button
          type="button"
          aria-label="Use essential cookies only"
          onClick={() => handleChoice('rejected')}
          className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <p className="mt-2 text-xs leading-relaxed text-slate-600">
        We use essential storage for your Lesson Pack &amp; My Classes, plus optional analytics and contextual ads to keep KinderESL 100% free. Rejecting optional cookies keeps non-personalized ads enabled without tracking.{' '}
        <Link href="/cookie-policy" className="font-semibold text-[#2E6B6B] underline">
          Cookie Policy
        </Link>{' '}
        ·{' '}
        <Link href="/privacy-request" className="font-semibold text-[#2E6B6B] underline">
          Delete My Data
        </Link>
      </p>

      <div className="mt-3.5 flex items-center gap-2">
        <button
          type="button"
          onClick={() => handleChoice('rejected')}
          className="flex-1 px-3 py-2 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs font-bold transition-colors"
        >
          Essential Only
        </button>
        <button
          type="button"
          onClick={() => handleChoice('accepted')}
          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#2E6B6B] hover:bg-[#225151] text-white text-xs font-extrabold transition-colors"
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Accept All</span>
        </button>
      </div>
    </div>
  );
}
