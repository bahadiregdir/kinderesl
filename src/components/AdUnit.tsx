'use client';

import React, { useEffect, useRef, useState } from 'react';
import { siteConfig } from '@/config/site';
import { AD_PREVIEW_EVENT, syncAdPreviewFromUrl } from '@/lib/ad-preview';
import { Megaphone } from 'lucide-react';

interface AdUnitProps {
  slotType: 'in-content' | 'sidebar' | 'pre-download';
  className?: string;
}

const SLOT_METADATA: Record<
  AdUnitProps['slotType'],
  { label: string; sizeText: string; minHeight: string }
> = {
  'in-content': {
    label: 'In-Content Banner Slot',
    sizeText: '728×90 Desktop / 336×280 Mobile',
    minHeight: 'min-h-[120px] sm:min-h-[140px]',
  },
  sidebar: {
    label: 'Desktop Sidebar Slot',
    sizeText: '300×250 Medium Rectangle / 300×600',
    minHeight: 'min-h-[250px]',
  },
  'pre-download': {
    label: 'Pre-Download Modal Slot',
    sizeText: '336×280 / Responsive Box',
    minHeight: 'min-h-[110px]',
  },
};

const MONDIAD_BANNERS = {
  inContentDesktop: '3af2c394-2ed7-4b3c-98ab-2894cf1e9d2d',
  inContentMobile: 'c88c18b8-50eb-4b2a-b5fb-4486fb7446de',
  sidebar: 'c3214a46-3224-4e09-ac27-05634c6d27ac',
  preDownload: '1f19e320-124e-4934-a243-5e412ccda680',
} as const;

export function AdUnit({ slotType, className = '' }: AdUnitProps) {
  const [adPreview, setAdPreview] = useState(false);
  const [isDesktop, setIsDesktop] = useState<boolean | null>(null);
  const [mondiadFilled, setMondiadFilled] = useState(false);
  const mondiadRef = useRef<HTMLDivElement>(null);

  const isEnabled = siteConfig.adsense.enabled;
  const clientId = siteConfig.adsense.client?.trim() || '';
  const hasValidClient =
    Boolean(isEnabled) &&
    Boolean(clientId) &&
    !clientId.startsWith('ca-pub-XXX') &&
    /^ca-pub-\d+$/.test(clientId);

  let slotId = siteConfig.adsense.slots.inContent;
  if (slotType === 'sidebar') {
    slotId = siteConfig.adsense.slots.sidebar;
  } else if (slotType === 'pre-download') {
    slotId = siteConfig.adsense.slots.preDownload;
  }

  const shouldRenderLiveAd = hasValidClient && Boolean(slotId && slotId.trim() !== '');

  useEffect(() => {
    const updatePreview = () => {
      setAdPreview(syncAdPreviewFromUrl());
    };
    updatePreview();

    window.addEventListener(AD_PREVIEW_EVENT, updatePreview);
    return () => window.removeEventListener(AD_PREVIEW_EVENT, updatePreview);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(min-width: 768px)');
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const mondiadBanId =
    !shouldRenderLiveAd && !adPreview && isDesktop !== null
      ? slotType === 'sidebar'
        ? isDesktop
          ? MONDIAD_BANNERS.sidebar
          : null
        : slotType === 'pre-download'
          ? MONDIAD_BANNERS.preDownload
          : isDesktop
            ? MONDIAD_BANNERS.inContentDesktop
            : MONDIAD_BANNERS.inContentMobile
      : null;

  useEffect(() => {
    if (!mondiadBanId || typeof window === 'undefined') return;
    const p = window.location.pathname || '';
    if (p === '/games' || p.startsWith('/games/') || p.startsWith('/admin')) return;

    const el = mondiadRef.current;
    if (!el) return;

    const checkFilled = () => {
      if (el.childElementCount > 0 || el.offsetHeight > 10) {
        setMondiadFilled(true);
      }
    };
    checkFilled();

    const observer = new MutationObserver(checkFilled);
    observer.observe(el, { childList: true, subtree: true });

    const timer = window.setTimeout(() => {
      if (el.childElementCount > 0) return;
      const s = document.createElement('script');
      s.async = true;
      s.src = 'https://ss.hokmnd.com/banner.js';
      document.head.appendChild(s);
    }, 250);

    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, [mondiadBanId]);

  useEffect(() => {
    if (!shouldRenderLiveAd || typeof window === 'undefined') return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch (e) {
      console.error('AdSense push error:', e);
    }
  }, [shouldRenderLiveAd, slotType, slotId]);

  if (shouldRenderLiveAd) {
    const liveMinHeight =
      slotType === 'sidebar'
        ? 'min-h-[280px]'
        : slotType === 'pre-download'
        ? 'min-h-[120px]'
        : 'min-h-[250px]';

    return (
      <aside
        aria-label="Advertisement"
        className={`w-full my-6 text-center ${liveMinHeight} ${className}`}
      >
        <div className="text-[10px] uppercase tracking-wider text-slate-500 mb-1">
          Advertisement
        </div>
        <ins
          className="adsbygoogle"
          style={{ display: 'block' }}
          data-ad-client={clientId}
          data-ad-slot={slotId}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      </aside>
    );
  }

  if (adPreview) {
    const meta = SLOT_METADATA[slotType];
    return (
      <aside
        aria-label={`Ad slot preview: ${meta.label}`}
        data-ad-preview={slotType}
        className={`w-full my-5 rounded-xl border-2 border-dashed border-[#2E6B6B]/45 bg-[#F0F7F7]/80 px-4 py-5 flex flex-col items-center justify-center text-center gap-1.5 ${meta.minHeight} ${className}`}
      >
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#2E6B6B] text-white text-[10px] font-bold uppercase tracking-wider">
          <Megaphone className="w-3 h-3" />
          <span>{meta.label}</span>
        </div>
        <p className="text-xs font-semibold text-slate-800">{meta.sizeText}</p>
        <p className="text-[11px] text-slate-500">
          Stealth Mode · Visible only with <code className="font-mono">?adpreview=1</code>
        </p>
      </aside>
    );
  }

  if (mondiadBanId) {
    return (
      <aside
        aria-label="Advertisement"
        className={
          mondiadFilled
            ? `w-full my-6 flex flex-col items-center justify-center text-center ${className}`
            : 'w-full h-px overflow-hidden opacity-0 pointer-events-none'
        }
      >
        {mondiadFilled && (
          <div className="text-[10px] uppercase tracking-wider text-slate-400 mb-1">
            Advertisement
          </div>
        )}
        <div
          ref={mondiadRef}
          data-mndbanid={mondiadBanId}
          className="flex items-center justify-center w-full overflow-hidden"
        />
      </aside>
    );
  }

  return null;
}
