'use client';

import React, { useEffect, useState } from 'react';
import { AdUnit } from '@/components/AdUnit';
import { siteConfig } from '@/config/site';
import { trackEvent } from '@/lib/analytics';
import { CheckCircle2, FileDown, Layers, X } from 'lucide-react';

interface ThemePackDownloadBoxProps {
  slug: string;
  title: string;
  packPdfUrl?: string | null;
  packPdfA4Url?: string | null;
}

export function ThemePackDownloadBox({
  slug,
  title,
  packPdfUrl,
  packPdfA4Url,
}: ThemePackDownloadBoxProps) {
  if (!packPdfUrl && !packPdfA4Url) return null;

  const hasRealAdSense = Boolean(
    siteConfig.adsense.enabled &&
      siteConfig.adsense.client &&
      !siteConfig.adsense.client.startsWith('ca-pub-XXX') &&
      siteConfig.adsense.rewardedAdEnabled !== false
  );
  const initialSeconds = hasRealAdSense ? 3 : 0;

  const defaultUrl = packPdfUrl || packPdfA4Url || '';
  const defaultVariant = packPdfUrl ? 'letter' : 'a4';

  const [modalOpen, setModalOpen] = useState(false);
  const [activeUrl, setActiveUrl] = useState<string>(defaultUrl);
  const [activeVariant, setActiveVariant] = useState<string>(defaultVariant);
  const [countdown, setCountdown] = useState(initialSeconds);
  const [downloadStarted, setDownloadStarted] = useState(false);

  function triggerDownload(url: string, variant: string) {
    trackEvent('theme_pack_download', { slug, variant });
    fetch('/api/analytics/event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'theme_pack_download',
        slug,
        variant,
      }),
      keepalive: true,
    }).catch(() => {});

    const a = document.createElement('a');
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.download = `${slug}-theme-pack-${variant}.pdf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  function startFlow(url: string, variant: string) {
    setActiveUrl(url);
    setActiveVariant(variant);
    setCountdown(initialSeconds);
    setDownloadStarted(false);
    setModalOpen(true);
  }

  useEffect(() => {
    if (!modalOpen || countdown <= 0) return;
    const t = setTimeout(() => setCountdown((c) => Math.max(0, c - 1)), 1000);
    return () => clearTimeout(t);
  }, [modalOpen, countdown]);

  useEffect(() => {
    if (modalOpen && countdown === 0 && !downloadStarted) {
      setDownloadStarted(true);
      triggerDownload(activeUrl, activeVariant);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modalOpen, countdown, downloadStarted]);

  return (
    <>
      <div className="rounded-2xl border border-[#cde0e0] bg-[#F0F7F7]/85 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-base font-bold text-slate-900 font-heading flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#2E6B6B]" />
              <span>Download Complete Theme Pack PDF</span>
            </h2>
            <p className="text-xs text-slate-600">
              100% free combined printable bundle — instant download with no registration.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {packPdfUrl && (
              <button
                type="button"
                onClick={() => startFlow(packPdfUrl, 'letter')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#2E6B6B] hover:bg-[#225151] text-white text-sm font-bold shadow-sm transition-colors cursor-pointer"
              >
                <FileDown className="w-4 h-4" />
                <span>Download US Letter PDF</span>
              </button>
            )}
            {packPdfA4Url && (
              <button
                type="button"
                onClick={() => startFlow(packPdfA4Url, 'a4')}
                className={`inline-flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-bold transition-colors cursor-pointer ${
                  packPdfUrl
                    ? 'bg-white border border-slate-200 text-slate-800 hover:border-[#2E6B6B] hover:text-[#2E6B6B]'
                    : 'bg-[#2E6B6B] hover:bg-[#225151] text-white shadow-sm'
                }`}
              >
                <FileDown className="w-4 h-4" />
                <span>Download A4 PDF</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Downloading ${title}`}
        >
          <div className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-slate-200 space-y-4">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="absolute top-3 right-3 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              aria-label="Close download modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="space-y-1 pr-6">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2E6B6B]">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>{countdown > 0 ? `Preparing PDF in ${countdown}s...` : 'Download Started!'}</span>
              </div>
              <h3 className="text-base font-bold text-slate-900 font-heading">
                {title} ({activeVariant.toUpperCase()})
              </h3>
            </div>

            <AdUnit slotType="pre-download" />

            <div className="flex items-center justify-between gap-3 pt-1">
              <a
                href={activeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-bold text-[#2E6B6B] hover:underline"
              >
                Click here if download didn&apos;t start →
              </a>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
