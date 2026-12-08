'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight, Sparkles, X } from 'lucide-react';
import { ACTIVE_WHATS_NEW, type WhatsNewItem } from '@/config/whats-new';
import { trackInteraction } from '@/lib/analytics';
import type { SiteSettings } from '@/types/worksheet';

const STORAGE_KEY = 'kinderesl_whats_new_seen_v1';

interface WhatsNewToastProps {
  config?: SiteSettings['whatsNew'];
}

/**
 * Polished, non-intrusive corner card announcing newly added games, tools, or activities.
 * Controlled via Admin Settings (`whatsNew.enabled`) and suppressed on /games*, /listen*, and /admin*.
 */
export function WhatsNewToast({ config }: WhatsNewToastProps) {
  const pathname = usePathname() || '/';
  const [mounted, setMounted] = useState(false);
  const [entered, setEntered] = useState(false);

  const item: WhatsNewItem = {
    enabled: config ? config.enabled : ACTIVE_WHATS_NEW.enabled,
    id: config?.id || ACTIVE_WHATS_NEW.id,
    badge: config?.badge || ACTIVE_WHATS_NEW.badge,
    title: config?.title || ACTIVE_WHATS_NEW.title,
    description: config?.description ?? ACTIVE_WHATS_NEW.description,
    href: config?.href || ACTIVE_WHATS_NEW.href,
    ctaLabel: config?.ctaLabel || ACTIVE_WHATS_NEW.ctaLabel,
    imageUrl: config?.imageUrl || ACTIVE_WHATS_NEW.imageUrl,
  };

  const isSuppressedRoute =
    pathname.startsWith('/admin') ||
    pathname === '/games' ||
    pathname.startsWith('/games/') ||
    pathname === '/listen' ||
    pathname.startsWith('/listen/');

  useEffect(() => {
    if (!item.enabled || isSuppressedRoute) {
      setEntered(false);
      setMounted(false);
      return;
    }

    try {
      const seenId = window.localStorage.getItem(STORAGE_KEY);
      if (seenId === item.id) return;
    } catch {
      // Ignore storage errors
    }

    let rafId = 0;
    let autoHideTimer = 0;
    let unmountTimer = 0;

    const timer = window.setTimeout(() => {
      setMounted(true);
      rafId = window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          setEntered(true);
        });
      });
      trackInteraction('whats_new', 'shown', item.id);

      autoHideTimer = window.setTimeout(() => {
        try {
          window.localStorage.setItem(STORAGE_KEY, item.id);
        } catch {
          // Ignore storage errors
        }
        setEntered(false);
        unmountTimer = window.setTimeout(() => setMounted(false), 700);
      }, 8000);
    }, 2000);

    return () => {
      window.clearTimeout(timer);
      if (autoHideTimer) window.clearTimeout(autoHideTimer);
      if (unmountTimer) window.clearTimeout(unmountTimer);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [item.enabled, item.id, isSuppressedRoute]);

  if (!item.enabled || isSuppressedRoute || !mounted) {
    return null;
  }

  const markSeen = (action: 'dismiss' | 'click') => {
    try {
      window.localStorage.setItem(STORAGE_KEY, item.id);
    } catch {
      // Ignore storage errors
    }
    trackInteraction('whats_new', action, item.id);
    setEntered(false);
    window.setTimeout(() => setMounted(false), 500);
  };

  const isWorksheetDetail = pathname.startsWith('/worksheets/') && pathname.split('/').length === 3;

  return (
    <aside
      aria-label="What's new on KinderESL"
      className={`fixed z-30 right-3 left-3 sm:left-auto sm:right-5 sm:w-[360px] transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        entered
          ? 'opacity-100 translate-y-0 pointer-events-auto'
          : 'opacity-0 translate-y-6 pointer-events-none'
      } ${isWorksheetDetail ? 'bottom-20 sm:bottom-5' : 'bottom-3 sm:bottom-5'}`}
    >
      <div className="relative overflow-hidden rounded-2xl bg-white border border-[#b9d4d4] shadow-[0_18px_45px_-12px_rgba(15,23,42,0.28)]">
        {/* Top Accent Header */}
        <div className="bg-gradient-to-r from-[#2E6B6B] to-[#235454] px-3 py-1.5 sm:px-3.5 sm:py-2 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wider text-amber-300">
            <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-amber-300 text-amber-300" />
            <span>{item.badge}</span>
          </span>
          <button
            type="button"
            onClick={() => markSeen('dismiss')}
            aria-label="Dismiss announcement"
            className="p-0.5 sm:p-1 rounded-lg text-white/75 hover:text-white hover:bg-white/15 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Mobile Compact Row (< sm) */}
        <div className="sm:hidden px-3 py-2.5 flex items-center gap-2.5">
          {item.imageUrl && (
            <Link
              href={item.href}
              onClick={() => markSeen('click')}
              className="shrink-0 w-11 h-11 rounded-lg overflow-hidden border border-slate-200 bg-slate-900 block"
            >
              <img
                src={item.imageUrl}
                alt={item.title}
                className="w-full h-full object-cover"
              />
            </Link>
          )}
          <div className="flex-1 min-w-0">
            <h4 className="text-xs font-extrabold text-slate-900 truncate font-heading">
              {item.title}
            </h4>
            {item.description && (
              <p className="text-[11px] text-slate-500 truncate mt-0.5">
                {item.description}
              </p>
            )}
          </div>
          <Link
            href={item.href}
            onClick={() => markSeen('click')}
            className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#F2B544] hover:bg-[#e5a635] text-slate-950 text-[11px] font-extrabold shadow-2xs"
          >
            <span>Open</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        {/* Desktop Card Body (>= sm) */}
        <div className="hidden sm:flex p-3.5 items-start gap-3.5">
          {item.imageUrl && (
            <Link
              href={item.href}
              onClick={() => markSeen('click')}
              className="group shrink-0 w-20 h-16 rounded-xl overflow-hidden border border-slate-200 bg-slate-900 shadow-xs block"
            >
              <img
                src={item.imageUrl}
                alt={item.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
            </Link>
          )}

          <div className="flex-1 min-w-0 space-y-1.5">
            <h4 className="text-sm font-extrabold text-slate-900 leading-snug font-heading">
              {item.title}
            </h4>
            {item.description && (
              <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                {item.description}
              </p>
            )}
            <div className="pt-0.5">
              <Link
                href={item.href}
                onClick={() => markSeen('click')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F2B544] hover:bg-[#e5a635] text-slate-950 text-xs font-extrabold shadow-2xs transition-colors"
              >
                <span>{item.ctaLabel}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
