'use client';

import React, { useEffect, useState } from 'react';
import { AdUnit } from '@/components/AdUnit';
import { siteConfig } from '@/config/site';
import { trackEvent } from '@/lib/analytics';
import { BookOpen, CheckCircle2, FileDown, X } from 'lucide-react';

interface MiniBookDownloadBoxProps {
  slug: string;
  title: string;
  pdfUrl: string;
  pdfUrlA4?: string | null;
  bigBookPdfUrl?: string | null;
  colorPdfUrl?: string | null;
  colorPdfUrlA4?: string | null;
  colorBigBookPdfUrl?: string | null;
}

export function MiniBookDownloadBox({
  slug,
  title,
  pdfUrl,
  pdfUrlA4,
  bigBookPdfUrl,
  colorPdfUrl,
  colorPdfUrlA4,
  colorBigBookPdfUrl,
}: MiniBookDownloadBoxProps) {
  const hasRealAdSense = Boolean(
    siteConfig.adsense.enabled &&
      siteConfig.adsense.client &&
      !siteConfig.adsense.client.startsWith('ca-pub-XXX') &&
      siteConfig.adsense.rewardedAdEnabled !== false
  );
  const initialSeconds = hasRealAdSense ? 3 : 0;

  const [modalOpen, setModalOpen] = useState(false);
  const [activeUrl, setActiveUrl] = useState<string>(pdfUrl);
  const [activeVariant, setActiveVariant] = useState<string>('letter');
  const [countdown, setCountdown] = useState(initialSeconds);
  const [downloadStarted, setDownloadStarted] = useState(false);

  function triggerDownload(url: string, variant: string) {
    trackEvent('minibook_download', { slug, variant });
    fetch('/api/analytics/event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'minibook_download',
        slug,
        variant,
      }),
      keepalive: true,
    }).catch(() => {});

    const a = document.createElement('a');
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.download = `${slug}-${variant}.pdf`;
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

  const hasSecondaryDownloads = Boolean(
    colorPdfUrl || colorPdfUrlA4 || pdfUrlA4 || bigBookPdfUrl || colorBigBookPdfUrl
  );

  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={() => startFlow(pdfUrl, 'letter')}
        className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-2xl bg-[#2E6B6B] hover:bg-[#245656] text-white text-base font-extrabold shadow-sm transition-colors"
      >
        <FileDown className="w-5 h-5" />
        <span>
          {colorPdfUrl
            ? 'Download Coloring Version (B&W)'
            : 'Download Free Mini Book PDF (US Letter)'}
        </span>
      </button>

      {hasSecondaryDownloads && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {colorPdfUrl && (
            <button
              type="button"
              onClick={() => startFlow(colorPdfUrl, 'color')}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 text-xs font-bold transition-colors"
            >
              <FileDown className="w-4 h-4 text-[#2E6B6B]" />
              <span>Full Color Version</span>
            </button>
          )}
          {colorPdfUrlA4 && (
            <button
              type="button"
              onClick={() => startFlow(colorPdfUrlA4, 'color-a4')}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 text-xs font-bold transition-colors"
            >
              <FileDown className="w-4 h-4 text-[#2E6B6B]" />
              <span>Full Color Version (A4)</span>
            </button>
          )}
          {pdfUrlA4 && (
            <button
              type="button"
              onClick={() => startFlow(pdfUrlA4, 'a4')}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 text-xs font-bold transition-colors"
            >
              <FileDown className="w-4 h-4 text-[#2E6B6B]" />
              <span>Download A4 Format</span>
            </button>
          )}
          {bigBookPdfUrl && (
            <button
              type="button"
              onClick={() => startFlow(bigBookPdfUrl, 'big-book')}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 text-xs font-bold transition-colors"
            >
              <BookOpen className="w-4 h-4 text-[#2E6B6B]" />
              <span>Download Big Book (1 Page/Panel)</span>
            </button>
          )}
          {colorBigBookPdfUrl && (
            <button
              type="button"
              onClick={() => startFlow(colorBigBookPdfUrl, 'color-big-book')}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 text-xs font-bold transition-colors"
            >
              <BookOpen className="w-4 h-4 text-[#2E6B6B]" />
              <span>Full Color Big Book</span>
            </button>
          )}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 space-y-4 shadow-xl relative">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              aria-label="Close download modal"
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-700"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-[#F0F7F7] text-[#2E6B6B] flex items-center justify-center">
                {downloadStarted ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                ) : (
                  <FileDown className="w-5 h-5" />
                )}
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-slate-900 font-heading">
                  {downloadStarted ? 'Your PDF is Ready!' : `Preparing PDF (${countdown}s)...`}
                </h3>
                <p className="text-xs text-slate-500 line-clamp-1">{title}</p>
              </div>
            </div>

            <AdUnit slotType="pre-download" />

            <div className="flex items-center justify-between gap-3 pt-1">
              <a
                href={activeUrl}
                target="_blank"
                rel="noopener noreferrer"
                download={`${slug}-${activeVariant}.pdf`}
                className="flex-1 text-center px-4 py-2.5 rounded-xl bg-[#2E6B6B] hover:bg-[#245656] text-white text-xs font-bold transition-colors"
              >
                Click here if download didn&apos;t start
              </a>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
