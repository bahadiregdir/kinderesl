'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight, Sparkles, X } from 'lucide-react';
import { ACTIVE_WHATS_NEW } from '@/config/whats-new';

const STORAGE_KEY = 'kinderesl_whats_new_seen_v1';

/**
 * Non-intrusive corner toast announcing newly added games, tools, or activities.
 * Suppressed on /games*, /listen*, and /admin* so classrooms stay distraction-free.
 */
export function WhatsNewToast() {
  const pathname = usePathname() || '/';
  const [visible, setVisible] = useState(false);

  const isSuppressedRoute =
    pathname.startsWith('/admin') ||
    pathname === '/games' ||
    pathname.startsWith('/games/') ||
    pathname === '/listen' ||
    pathname.startsWith('/listen/');

  useEffect(() => {
    if (!ACTIVE_WHATS_NEW || isSuppressedRoute) {
      setVisible(false);
      return;
    }

    try {
      const seenId = window.localStorage.getItem(STORAGE_KEY);
      if (seenId === ACTIVE_WHATS_NEW.id) return;
    } catch {
      // Ignore storage errors
    }

    const timer = window.setTimeout(() => {
      setVisible(true);
    }, 4500);

    return () => window.clearTimeout(timer);
  }, [isSuppressedRoute]);

  if (!ACTIVE_WHATS_NEW || isSuppressedRoute || !visible) {
    return null;
  }

  const item = ACTIVE_WHATS_NEW;

  const markSeen = () => {
    try {
      window.localStorage.setItem(STORAGE_KEY, item.id);
    } catch {
      // Ignore storage errors
    }
    setVisible(false);
  };

  const isWorksheetDetail = pathname.startsWith('/worksheets/') && pathname.split('/').length === 3;

  return (
    <aside
      aria-label="What's new on KinderESL"
      className={`fixed z-30 right-3 left-3 sm:left-auto sm:right-5 sm:w-[350px] transition-all duration-300 ${
        isWorksheetDetail ? 'bottom-20 sm:bottom-5' : 'bottom-3 sm:bottom-5'
      }`}
    >
      <div className="relative rounded-2xl bg-white/95 backdrop-blur-md border border-[#cde0e0] shadow-xl p-3 sm:p-3.5 flex items-center sm:items-start gap-3">
        <button
          type="button"
          onClick={markSeen}
          aria-label="Dismiss announcement"
          className="absolute top-2 right-2 p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <Link
          href={ACTIVE_WHATS_NEW.href}
          onClick={markSeen}
          className="shrink-0 w-14 h-14 sm:w-16 sm:h-16 rounded-xl overflow-hidden border border-slate-200 bg-slate-900 block"
        >
          <img
            src={ACTIVE_WHATS_NEW.imageUrl}
            alt={ACTIVE_WHATS_NEW.title}
            className="w-full h-full object-cover"
          />
        </Link>

        <div className="flex-1 min-w-0 pr-5 space-y-1">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-[#F0F7F7] text-[#2E6B6B] border border-[#cde0e0]">
            <Sparkles className="w-3 h-3 text-[#F2B544]" />
            <span>{ACTIVE_WHATS_NEW.badge}</span>
          </span>
          <h4 className="text-xs sm:text-sm font-extrabold text-slate-900 leading-snug">
            {ACTIVE_WHATS_NEW.title}
          </h4>
          <p className="hidden sm:block text-[11px] text-slate-600 leading-relaxed line-clamp-2">
            {ACTIVE_WHATS_NEW.description}
          </p>
          <Link
            href={ACTIVE_WHATS_NEW.href}
            onClick={markSeen}
            className="inline-flex items-center gap-1 text-xs font-bold text-[#2E6B6B] hover:underline pt-0.5"
          >
            <span>{ACTIVE_WHATS_NEW.ctaLabel}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </aside>
  );
}
