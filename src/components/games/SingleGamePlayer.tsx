'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ExternalLink,
  FileDown,
  Maximize2,
  Monitor,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { getSiteUrl } from '@/config/site';
import { useMyClasses } from '@/context/MyClassesContext';
import { RotateLandscapePrompt } from '@/components/games/RotateLandscapePrompt';
import { ClassroomSessionBar } from '@/components/games/ClassroomSessionBar';
import { FeedbackTrigger } from '@/components/FeedbackTrigger';
import { trackInteraction } from '@/lib/analytics';

export interface CompanionWorksheetLink {
  title: string;
  href: string;
  pdfHref?: string;
}

export interface SingleGamePlayerProps {
  title: string;
  badge: string;
  description: string;
  iframeSrc: string;
  tips: string[];
  worksheets: CompanionWorksheetLink[];
}

export function SingleGamePlayer({
  title,
  badge,
  description,
  iframeSrc,
  tips,
  worksheets,
}: SingleGamePlayerProps) {
  const frameWrapRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [mobileScale, setMobileScale] = useState<number | null>(null);
  const [maxFrameWidth, setMaxFrameWidth] = useState<number | null>(null);
  const [stageOffset, setStageOffset] = useState<{ left: number; top: number }>({
    left: 0,
    top: 0,
  });
  const { classes, activeClass, activeClassId, openDrawer, recordGamePlayed } = useMyClasses();
  const [smartboardMode, setSmartboardMode] = useState(false);

  useEffect(() => {
    const el = frameWrapRef.current;
    if (!el) return;
    const updateScale = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const isFullscreen = Boolean(document.fullscreenElement);

      if (!isFullscreen && !smartboardMode && vh > 0 && vh < 560 && vw > vh) {
        // Reserve ~108px for sticky navbar + spacing so the entire 16:9 stage fits below it
        const targetH = Math.max(200, vh - 108);
        setMaxFrameWidth(Math.floor((targetH * 16) / 9));
      } else {
        setMaxFrameWidth(null);
      }

      const w = el.clientWidth;
      const h = el.clientHeight;
      if (w > 0 && h > 0 && (w < 1024 || h < 576)) {
        const scale = Math.min(w / 1024, h / 576);
        setMobileScale(scale);
        setStageOffset({
          left: Math.max(0, Math.round((w - 1024 * scale) / 2)),
          top: Math.max(0, Math.round((h - 576 * scale) / 2)),
        });
      } else {
        setMobileScale(null);
        setStageOffset({ left: 0, top: 0 });
      }
    };
    updateScale();
    const ro = new ResizeObserver(updateScale);
    ro.observe(el);
    window.addEventListener('resize', updateScale);
    window.addEventListener('orientationchange', updateScale);
    document.addEventListener('fullscreenchange', updateScale);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', updateScale);
      window.removeEventListener('orientationchange', updateScale);
      document.removeEventListener('fullscreenchange', updateScale);
    };
  }, [smartboardMode]);

  useEffect(() => {
    try {
      iframeRef.current?.contentWindow?.postMessage(
        { type: 'kinderesl-classes-updated' },
        window.location.origin
      );
    } catch {
      // Ignore cross-frame timing errors before iframe loads
    }
  }, [classes, activeClassId]);

  const handleFullscreen = () => {
    const el = frameWrapRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      el.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  const handleToggleSmartboard = () => {
    setSmartboardMode((prev) => {
      const next = !prev;
      if (next) {
        document.documentElement.requestFullscreen?.().catch(() => {});
      } else if (document.fullscreenElement) {
        document.exitFullscreen?.().catch(() => {});
      }
      return next;
    });
  };

  const siteUrl = getSiteUrl();
  const slugMatch = /^\/games\/([^/]+)\//i.exec(iframeSrc);
  const gameSlug = slugMatch ? slugMatch[1] : 'unknown';
  const gameUrl = slugMatch ? `${siteUrl}/games/${gameSlug}` : `${siteUrl}/games`;

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin) return;
      if (e.data && typeof e.data === 'object' && e.data.type === 'kinderesl-game-start') {
        const slug = typeof e.data.slug === 'string' && e.data.slug ? e.data.slug : gameSlug;
        if (slug === gameSlug) {
          trackInteraction('game', 'game_start', gameSlug);
          recordGamePlayed(gameSlug, activeClassId);
        }
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [gameSlug, activeClassId, recordGamePlayed]);

  const gameSchema = {
    '@context': 'https://schema.org',
    '@type': ['WebApplication', 'LearningResource'],
    name: title,
    description,
    url: gameUrl,
    applicationCategory: 'EducationalApplication',
    operatingSystem: 'Any (Web Browser, Interactive Whiteboard, iPad)',
    isAccessibleForFree: true,
    educationalUse: ['Interactive Whiteboard', 'Circle Time', 'ESL Vocabulary Practice'],
    typicalAgeRange: '3-6',
    publisher: { '@id': `${siteUrl}/#organization` },
  };

  return (
    <div className="bg-slate-50 min-h-screen pb-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(gameSchema) }}
      />
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumbs
            items={[
              { label: 'Classroom Games', href: '/games' },
              { label: title },
            ]}
          />
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#2E6B6B] bg-[#F0F7F7] px-2.5 py-1 rounded">
                <Monitor className="w-3.5 h-3.5" />
                <span>{badge}</span>
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>100% Ad-Free Classroom Player</span>
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight font-heading">
              {title}
            </h1>
            <p className="text-sm text-slate-600 max-w-2xl">{description}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              href="/games"
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 hover:border-[#2E6B6B] text-slate-700 text-xs font-bold transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>All Games</span>
            </Link>
            <button
              type="button"
              onClick={() => openDrawer('overview')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-bold border transition-colors ${
                activeClass
                  ? 'bg-[#F0F7F7] hover:bg-[#e1efef] border-[#2E6B6B]/40 text-[#2E6B6B]'
                  : 'bg-emerald-600 hover:bg-emerald-700 border-emerald-600 text-white shadow-sm'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>
                {activeClass
                  ? `${activeClass.name} (${activeClass.students.length}) · Switch`
                  : 'Add Class Roster'}
              </span>
            </button>
            <button
              type="button"
              onClick={handleFullscreen}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#2E6B6B] hover:bg-[#225151] text-white text-xs font-bold shadow-sm transition-colors"
            >
              <Maximize2 className="w-4 h-4" />
              <span>Fullscreen</span>
            </button>
            <a
              href={iframeSrc}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold shadow-sm transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
              <span>New Tab</span>
            </a>
          </div>
        </div>

        {/* Classroom Session Bar + Smartboard Mode Wrapper */}
        <div
          className={
            smartboardMode
              ? 'fixed inset-0 w-screen h-dvh z-50 bg-slate-950 p-2 sm:p-3 overflow-hidden flex flex-col gap-2'
              : 'space-y-4'
          }
        >
          <ClassroomSessionBar
            gameSlug={gameSlug}
            smartboardMode={smartboardMode}
            onToggleSmartboard={handleToggleSmartboard}
          />

          {/* Game Player Container (fills full available viewport in Smartboard Mode; 16:9 responsive otherwise) */}
          <div
            ref={frameWrapRef}
            style={!smartboardMode && maxFrameWidth !== null ? { maxWidth: `${maxFrameWidth}px` } : undefined}
            className={`relative w-full mx-auto scroll-mt-24 overflow-hidden bg-slate-950 ${
              smartboardMode
                ? 'flex-1 min-h-0 rounded-xl border-2 border-slate-800 shadow-2xl'
                : 'aspect-video rounded-2xl border-4 border-slate-900 shadow-2xl'
            }`}
          >
          <RotateLandscapePrompt />
          <iframe
            ref={iframeRef}
            src={iframeSrc}
            title={title}
            style={
              mobileScale !== null
                ? {
                    position: 'absolute',
                    left: `${stageOffset.left}px`,
                    top: `${stageOffset.top}px`,
                    width: '1024px',
                    height: '576px',
                    transform: `scale(${mobileScale})`,
                    transformOrigin: 'top left',
                  }
                : undefined
            }
            className={mobileScale !== null ? 'border-0 block' : 'w-full h-full border-0'}
            allow="autoplay; fullscreen"
          />
          </div>
        </div>

        {/* Classroom Usage & Companion Worksheets */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-3">
            <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#2E6B6B]" />
              <span>How to Play on Your Classroom Smartboard</span>
            </h2>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-600 list-disc list-inside">
              {tips.map((tip) => (
                <li key={tip}>{tip}</li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-6 bg-[#F0F7F7] border border-[#d0e3e3] rounded-2xl p-5 sm:p-6 space-y-3">
            <h2 className="text-base font-extrabold text-slate-900">
              Companion Printable PDF Worksheets
            </h2>
            <div className="space-y-2.5">
              {worksheets.map((ws) => (
                <div
                  key={ws.href}
                  className="bg-white border border-slate-200 rounded-xl p-3 flex items-center justify-between gap-3"
                >
                  <Link
                    href={ws.href}
                    className="text-xs sm:text-sm font-bold text-slate-800 hover:text-[#2E6B6B] line-clamp-1"
                  >
                    {ws.title}
                  </Link>
                  {ws.pdfHref ? (
                    <a
                      href={ws.pdfHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2E6B6B] hover:bg-[#225151] text-white text-xs font-bold shrink-0"
                    >
                      <FileDown className="w-3.5 h-3.5" />
                      <span>PDF</span>
                    </a>
                  ) : (
                    <Link
                      href={ws.href}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2E6B6B] hover:bg-[#225151] text-white text-xs font-bold shrink-0"
                    >
                      <span>Open Tool</span>
                    </Link>
                  )}
                </div>
              ))}
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 flex justify-end">
              <FeedbackTrigger
                pageContext={`Smartboard Game: ${title}`}
                label="Share feedback on this game"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
