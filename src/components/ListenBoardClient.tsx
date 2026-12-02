'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import QRCode from 'qrcode';
import {
  LISTEN_THEME_PACKS,
  buildListenSharePath,
  type ListenCardItem,
} from '@/lib/audio';
import { clipartUrl, formatClipartLabel } from '@/lib/clipart';
import { trackInteraction } from '@/lib/analytics';
import {
  Volume2,
  Play,
  Square,
  Sparkles,
  QrCode,
  CheckCircle2,
  Download,
  Gauge,
  Search,
} from 'lucide-react';

interface ListenBoardClientProps {
  title: string;
  subtitle: string;
  items: ListenCardItem[];
  activePackSlug?: string;
  enableSearchFilter?: boolean;
  hideThemeTabs?: boolean;
}

export function ListenBoardClient({
  title,
  subtitle,
  items,
  activePackSlug,
  enableSearchFilter = false,
  hideThemeTabs = false,
}: ListenBoardClientProps) {
  const [speed, setSpeed] = useState<1 | 0.75>(1);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [playingAll, setPlayingAll] = useState(false);
  const [quizTarget, setQuizTarget] = useState<ListenCardItem | null>(null);
  const [quizStatus, setQuizStatus] = useState<'idle' | 'correct' | 'try-again'>('idle');
  const [searchQuery, setSearchQuery] = useState('');
  const [themeFilter, setThemeFilter] = useState('all');
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [shareUrl, setShareUrl] = useState<string>('');

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playAllStopRef = useRef(false);

  const [urlWordFilter, setUrlWordFilter] = useState<string[] | null>(null);

  useEffect(() => {
    if (!enableSearchFilter || typeof window === 'undefined') return;
    const sp = new URLSearchParams(window.location.search);
    const raw = (sp.get('w') || sp.get('words') || '').trim();
    const themeParam = (sp.get('theme') || '').trim().toLowerCase();
    Promise.resolve().then(() => {
      if (raw) {
        setUrlWordFilter(
          raw
            .split(/[,|]+/)
            .map((s) => s.trim().toLowerCase())
            .filter(Boolean)
        );
      } else if (themeParam) {
        setThemeFilter(themeParam);
      }
    });
  }, [enableSearchFilter]);

  const visibleItems = useMemo(() => {
    if (!enableSearchFilter) return items;
    if (urlWordFilter && urlWordFilter.length > 0) {
      const set = new Set(urlWordFilter);
      const matched = items.filter(
        (it) => set.has(it.id.toLowerCase()) || set.has(it.word.toLowerCase())
      );
      if (matched.length > 0) return matched;
    }
    const q = searchQuery.trim().toLowerCase();
    return items.filter((it) => {
      if (themeFilter !== 'all' && it.theme !== themeFilter) return false;
      if (!q) return true;
      return it.word.toLowerCase().includes(q) || it.theme.toLowerCase().includes(q);
    });
  }, [items, enableSearchFilter, searchQuery, themeFilter, urlWordFilter]);

  const wordIds = useMemo(() => visibleItems.map((it) => it.id), [visibleItems]);

  useEffect(() => {
    const origin =
      typeof window !== 'undefined' ? window.location.origin : 'https://kinderesl.com';
    const path = activePackSlug
      ? `/listen/${activePackSlug}`
      : buildListenSharePath(wordIds, title);
    const fullUrl = `${origin}${path}`;
    setShareUrl(fullUrl);
    QRCode.toDataURL(fullUrl, {
      width: 240,
      margin: 2,
      color: { dark: '#0F172A', light: '#FFFFFF' },
    })
      .then(setQrDataUrl)
      .catch(() => {});
  }, [activePackSlug, title, wordIds]);

  useEffect(() => {
    return () => {
      playAllStopRef.current = true;
      audioRef.current?.pause();
    };
  }, []);

  const playOne = (item: ListenCardItem): Promise<void> => {
    return new Promise((resolve) => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      setActiveId(item.id);
      const audio = new Audio(item.audioUrl);
      audio.playbackRate = speed;
      audioRef.current = audio;

      const finish = () => {
        setActiveId((curr) => (curr === item.id ? null : curr));
        resolve();
      };
      audio.onended = finish;
      audio.onerror = finish;
      audio.play().catch(finish);
    });
  };

  const handleCardTap = async (item: ListenCardItem) => {
    playAllStopRef.current = true;
    setPlayingAll(false);

    if (quizTarget) {
      if (item.id === quizTarget.id) {
        setQuizStatus('correct');
        trackInteraction('listen', 'quiz_correct', item.id, {
          pack: activePackSlug || 'custom',
        });
        await playOne(item);
        setTimeout(() => {
          const nextPool = visibleItems.filter((x) => x.id !== item.id);
          const next =
            nextPool[Math.floor(Math.random() * nextPool.length)] ?? visibleItems[0];
          setQuizTarget(next);
          setQuizStatus('idle');
          playOne(next);
        }, 900);
      } else {
        setQuizStatus('try-again');
        await playOne(item);
      }
      return;
    }

    trackInteraction('listen', 'word_play', item.id, {
      pack: activePackSlug || 'custom',
      speed,
    });
    await playOne(item);
  };

  const handlePlayAll = async () => {
    if (playingAll) {
      playAllStopRef.current = true;
      setPlayingAll(false);
      audioRef.current?.pause();
      setActiveId(null);
      return;
    }
    setQuizTarget(null);
    setQuizStatus('idle');
    playAllStopRef.current = false;
    setPlayingAll(true);
    trackInteraction('listen', 'play_all', activePackSlug || 'custom', {
      count: visibleItems.length,
      speed,
    });

    for (const item of visibleItems) {
      if (playAllStopRef.current) break;
      await playOne(item);
      if (playAllStopRef.current) break;
      await new Promise((r) => setTimeout(r, 350));
    }

    setPlayingAll(false);
    setActiveId(null);
  };

  const toggleQuiz = async () => {
    playAllStopRef.current = true;
    setPlayingAll(false);

    if (quizTarget) {
      setQuizTarget(null);
      setQuizStatus('idle');
      return;
    }
    if (visibleItems.length === 0) return;
    const pick = visibleItems[Math.floor(Math.random() * visibleItems.length)];
    setQuizTarget(pick);
    setQuizStatus('idle');
    trackInteraction('listen', 'quiz_start', activePackSlug || 'custom', {
      count: visibleItems.length,
    });
    await playOne(pick);
  };

  return (
    <div className="space-y-8">
      {/* Quick Theme Switcher */}
      {!hideThemeTabs && (
        <div className="flex flex-wrap items-center gap-1.5">
          {LISTEN_THEME_PACKS.map((pack) => {
            const isCurrent = activePackSlug === pack.slug;
            return (
              <Link
                key={pack.slug}
                href={`/listen/${pack.slug}`}
                className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-colors ${
                  isCurrent
                    ? 'bg-[#2E6B6B] text-white border-[#2E6B6B]'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-[#2E6B6B] hover:text-[#2E6B6B]'
                }`}
              >
                {pack.title}
              </Link>
            );
          })}
        </div>
      )}

      {/* Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
        <div className="space-y-0.5">
          <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 font-heading">
            {title}
          </h2>
          <p className="text-xs text-slate-600">{subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSpeed((s) => (s === 1 ? 0.75 : 1))}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-colors ${
              speed === 0.75
                ? 'bg-amber-50 border-amber-300 text-amber-900'
                : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Gauge className="w-3.5 h-3.5" />
            <span>{speed === 0.75 ? '0.75× Slow (ESL)' : '1.0× Normal'}</span>
          </button>

          <button
            type="button"
            onClick={handlePlayAll}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#2E6B6B] hover:bg-[#225151] text-white text-xs font-bold transition-colors"
          >
            {playingAll ? (
              <>
                <Square className="w-3.5 h-3.5" />
                <span>Stop</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" />
                <span>Play All ({visibleItems.length})</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={toggleQuiz}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors ${
              quizTarget
                ? 'bg-[#F2B544] border-[#e0a22e] text-slate-900'
                : 'bg-[#F0F7F7] border-[#d0e3e3] text-[#2E6B6B] hover:bg-[#e3f0f0]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{quizTarget ? 'Exit Listen & Find' : 'Listen & Find Game'}</span>
          </button>
        </div>
      </div>

      {/* Quiz Prompt Banner */}
      {quizTarget && (
        <div
          className={`p-4 rounded-2xl border flex flex-wrap items-center justify-between gap-3 ${
            quizStatus === 'correct'
              ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
              : quizStatus === 'try-again'
              ? 'bg-amber-50 border-amber-300 text-amber-900'
              : 'bg-[#F0F7F7] border-[#2E6B6B]/40 text-slate-900'
          }`}
        >
          <div className="flex items-center gap-2.5 text-sm font-bold">
            {quizStatus === 'correct' ? (
              <>
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                <span>Great job! That was &ldquo;{formatClipartLabel(quizTarget.clipart)}&rdquo;!</span>
              </>
            ) : quizStatus === 'try-again' ? (
              <span>Good try! Tap &ldquo;Hear Word Again&rdquo; and find the matching picture.</span>
            ) : (
              <span>Listen carefully and tap the matching picture!</span>
            )}
          </div>
          <button
            type="button"
            onClick={() => playOne(quizTarget)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#2E6B6B] text-white text-xs font-bold hover:bg-[#225151]"
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>Hear Word Again</span>
          </button>
        </div>
      )}

      {/* Search & Theme Filter in full Sound Library mode */}
      {enableSearchFilter && (
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search ${items.length} talking picture words (e.g. cat, umbrella, bus)...`}
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#2E6B6B]"
            />
          </div>
          <select
            value={themeFilter}
            onChange={(e) => setThemeFilter(e.target.value)}
            aria-label="Filter sound library by theme"
            className="px-3.5 py-2.5 text-sm font-semibold bg-white border border-slate-300 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#2E6B6B]"
          >
            <option value="all">All Themes ({items.length})</option>
            {Array.from(new Set(items.map((i) => i.theme)))
              .sort()
              .map((th) => (
                <option key={th} value={th}>
                  {th.charAt(0).toUpperCase() + th.slice(1)}
                </option>
              ))}
          </select>
        </div>
      )}

      {/* Picture + Audio Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {visibleItems.map((item) => {
          const isSpeaking = activeId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleCardTap(item)}
              className={`group rounded-2xl border-2 p-4 flex flex-col items-center justify-between gap-3 bg-white transition-all text-center active:scale-[0.98] ${
                isSpeaking
                  ? 'border-[#2E6B6B] bg-[#F0F7F7] shadow-md ring-2 ring-[#2E6B6B]/30 scale-[1.02]'
                  : 'border-slate-200 hover:border-[#2E6B6B] hover:shadow-sm'
              }`}
            >
              <div className="w-full flex items-center justify-end">
                <span
                  className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors ${
                    isSpeaking
                      ? 'bg-[#2E6B6B] text-white animate-pulse'
                      : 'bg-[#F0F7F7] text-[#2E6B6B] group-hover:bg-[#2E6B6B] group-hover:text-white'
                  }`}
                >
                  <Volume2 className="w-3.5 h-3.5" />
                </span>
              </div>

              <div className="w-24 h-24 sm:w-28 sm:h-28 flex items-center justify-center">
                <img
                  src={clipartUrl(item.clipart, { colorMode: 'color' })}
                  alt={item.word}
                  className="max-w-full max-h-full object-contain"
                />
              </div>

              <span className="text-base sm:text-lg font-extrabold text-slate-900 tracking-tight">
                {formatClipartLabel(item.clipart)}
              </span>
            </button>
          );
        })}
      </div>

      {/* Live QR Code Card for Instant Phone Testing */}
      <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#2E6B6B]">
            <QrCode className="w-4 h-4" />
            <span>Dynamic QR Audio Card</span>
          </div>
          <h3 className="text-lg font-bold text-slate-900">
            Scan with your phone to open &ldquo;{title}&rdquo;
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Every printable PDF can embed a compact QR code pointing directly to this dynamic Tap &amp; Listen board—so ESL students and parents hear crystal-clear English pronunciation at home.
          </p>
          {shareUrl && (
            <p className="text-[11px] font-mono text-slate-500 break-all">
              {shareUrl}
            </p>
          )}
          {qrDataUrl && (
            <a
              href={qrDataUrl}
              download={`qr-${activePackSlug || 'listen'}.png`}
              onClick={() =>
                trackInteraction('listen', 'qr_download', activePackSlug || 'custom')
              }
              className="inline-flex items-center gap-1.5 mt-1 px-3.5 py-2 rounded-xl bg-white border border-slate-300 hover:border-[#2E6B6B] text-xs font-bold text-slate-800 transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-[#2E6B6B]" />
              <span>Download QR PNG</span>
            </a>
          )}
        </div>

        {qrDataUrl && (
          <div className="p-3 rounded-2xl bg-white border border-slate-200 shadow-xs shrink-0">
            <img
              src={qrDataUrl}
              alt={`QR code for ${title}`}
              className="w-36 h-36 sm:w-40 sm:h-40"
            />
          </div>
        )}
      </div>
    </div>
  );
}
