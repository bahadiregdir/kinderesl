'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  BarChart3,
  Clock,
  Download,
  Eye,
  FileText,
  Globe,
  Layers,
  Loader2,
  Monitor,
  MousePointerClick,
  Radio,
  RefreshCw,
  Search,
  Smartphone,
  TrendingDown,
  TrendingUp,
  Users,
  Volume2,
  Gamepad2,
  Wrench,
  Music,
} from 'lucide-react';
import { TOOL_REGISTRY } from '@/data/tools';
import { AdminLiveTab } from './AdminLiveTab';
import type { DetailedAnalyticsPayload } from './admin-types';

type DayRange = 1 | 7 | 30 | 90 | 0;

const DAY_OPTIONS: Array<{ value: DayRange; label: string }> = [
  { value: 1, label: 'Bugün' },
  { value: 7, label: 'Son 7 Gün' },
  { value: 30, label: 'Son 30 Gün' },
  { value: 90, label: 'Son 90 Gün' },
  { value: 0, label: 'Tüm Zamanlar' },
];

const SUBJECT_BADGE_MAP: Record<string, string> = {
  phonics: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  vocabulary: 'bg-teal-50 text-teal-700 border-teal-200',
  tracing: 'bg-amber-50 text-amber-700 border-amber-200',
  stories: 'bg-rose-50 text-rose-700 border-rose-200',
  numbers: 'bg-sky-50 text-sky-700 border-sky-200',
};

function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  if (s < 60) return `${s} sn`;
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return rem > 0 ? `${m} dk ${rem} sn` : `${m} dk`;
}

function formatCountryLabel(code: string | null): string {
  if (!code || code === 'Bilinmiyor') return 'Bilinmiyor';
  const upper = code.trim().toUpperCase();
  try {
    const names = new Intl.DisplayNames(['tr'], { type: 'region' });
    const resolved = names.of(upper);
    return resolved && resolved !== upper ? `${upper} · ${resolved}` : upper;
  } catch {
    return upper;
  }
}

function formatShortTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString('tr-TR', {
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

interface AdminAnalyticsTabProps {
  liveCount?: number | null;
  onLiveCountChange?: (count: number) => void;
  onSelectSession?: (sessionId: string) => void;
}

export function AdminAnalyticsTab({
  liveCount,
  onLiveCountChange,
  onSelectSession,
}: AdminAnalyticsTabProps) {
  const [subTab, setSubTab] = useState<'overview' | 'engagement' | 'live'>('overview');
  const [days, setDays] = useState<DayRange>(30);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [lastVisitIso, setLastVisitIso] = useState<string | null>(null);
  const [sinceLastVisit, setSinceLastVisit] = useState<boolean>(false);
  const [hideSuspect, setHideSuspect] = useState<boolean>(true);
  const [showInternal, setShowInternal] = useState<boolean>(false);
  const [aiExpanded, setAiExpanded] = useState<boolean>(false);
  const [deviceMarkedInternal, setDeviceMarkedInternal] = useState<boolean | null>(null);
  const [markingInternal, setMarkingInternal] = useState<boolean>(false);
  const [data, setData] = useState<DetailedAnalyticsPayload | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [sessionsList, setSessionsList] = useState<DetailedAnalyticsPayload['recentSessions']>([]);
  const [sessionsPage, setSessionsPage] = useState<number>(1);
  const [sessionsTotal, setSessionsTotal] = useState<number>(0);
  const [sessionsTotalPages, setSessionsTotalPages] = useState<number>(1);
  const [onlyDownloadSessions, setOnlyDownloadSessions] = useState<boolean>(false);
  const [sessionsLoading, setSessionsLoading] = useState<boolean>(false);

  const loadSessionsPage = useCallback(
    async (
      nextPage: number,
      nextOnlyDownloads: boolean,
      overrides?: {
        days?: DayRange;
        date?: string;
        since?: string | null;
        hideSuspect?: boolean;
        showInternal?: boolean;
      }
    ) => {
      setSessionsLoading(true);
      try {
        const useDays = overrides?.days ?? days;
        const useDate = overrides?.date ?? selectedDate;
        const useSince =
          overrides?.since !== undefined
            ? overrides.since
            : sinceLastVisit
              ? lastVisitIso
              : null;
        const useHideSuspect = overrides?.hideSuspect ?? hideSuspect;
        const useShowInternal = overrides?.showInternal ?? showInternal;

        const params = new URLSearchParams({
          days: String(useDays),
          hideSuspect: useHideSuspect ? '1' : '0',
          showInternal: useShowInternal ? '1' : '0',
          tzOffset: String(new Date().getTimezoneOffset()),
          page: String(nextPage),
          limit: '25',
          onlyDownloads: nextOnlyDownloads ? '1' : '0',
        });
        if (useSince) {
          params.set('since', useSince);
        } else if (useDate) {
          params.set('date', useDate);
        }
        const res = await fetch(`/api/admin/sessions?${params.toString()}`, {
          cache: 'no-store',
        });
        if (!res.ok) return;
        const json = (await res.json()) as {
          sessions: DetailedAnalyticsPayload['recentSessions'];
          total: number;
          page: number;
          totalPages: number;
        };
        setSessionsList(json.sessions);
        setSessionsTotal(json.total);
        setSessionsPage(json.page);
        setSessionsTotalPages(json.totalPages);
      } finally {
        setSessionsLoading(false);
      }
    },
    [days, selectedDate, sinceLastVisit, lastVisitIso, hideSuspect, showInternal]
  );

  const toolTitleMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const tool of Object.values(TOOL_REGISTRY)) {
      map.set(tool.slug, tool.ogTitle || tool.slug);
    }
    map.set('_index', 'Araçlar Ana Sayfası (/tools)');
    return map;
  }, []);

  useEffect(() => {
    try {
      const key = 'kinderesl_admin_last_visit';
      const prev = localStorage.getItem(key);
      if (prev && Number.isFinite(Date.parse(prev))) {
        setLastVisitIso(prev);
      }
      localStorage.setItem(key, new Date().toISOString());
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleMarkVisitNow = () => {
    const nowIso = new Date().toISOString();
    try {
      localStorage.setItem('kinderesl_admin_last_visit', nowIso);
    } catch {
      // Ignore storage errors
    }
    setLastVisitIso(nowIso);
  };

  const loadAnalytics = useCallback(
    async (
      selectedDays: DayRange,
      signal?: AbortSignal,
      opts: { hideSuspect?: boolean; showInternal?: boolean; date?: string; since?: string | null } = {}
    ) => {
      const nextHideSuspect = opts.hideSuspect ?? hideSuspect;
      const nextShowInternal = opts.showInternal ?? showInternal;
      const nextDate = opts.date !== undefined ? opts.date : selectedDate;
      const nextSince = opts.since !== undefined ? opts.since : (sinceLastVisit ? lastVisitIso : null);
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams({
          days: String(selectedDays),
          hideSuspect: nextHideSuspect ? '1' : '0',
          showInternal: nextShowInternal ? '1' : '0',
          tzOffset: String(new Date().getTimezoneOffset()),
        });
        if (nextSince) {
          params.set('since', nextSince);
        } else if (nextDate) {
          params.set('date', nextDate);
        }
        const res = await fetch(`/api/admin/analytics?${params.toString()}`, {
          cache: 'no-store',
          signal,
        });
        if (!res.ok) {
          const body = (await res.json().catch(() => ({}))) as { error?: string };
          throw new Error(body.error || `Sunucu hatası (${res.status})`);
        }
        const json = (await res.json()) as { analytics: DetailedAnalyticsPayload };
        setData(json.analytics);
        setSessionsList(json.analytics.recentSessions);
        setSessionsPage(1);
        setSessionsTotal(json.analytics.overview.uniqueSessions);
        setSessionsTotalPages(Math.max(1, Math.ceil(json.analytics.overview.uniqueSessions / 25)));
        if (onlyDownloadSessions) {
          void loadSessionsPage(1, true, {
            days: selectedDays,
            date: nextDate,
            since: nextSince,
            hideSuspect: nextHideSuspect,
            showInternal: nextShowInternal,
          });
        }
      } catch (err) {
        if ((err as Error).name === 'AbortError') return;
        setError((err as Error).message || 'Analitik verileri yüklenemedi.');
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [hideSuspect, showInternal, selectedDate, sinceLastVisit, lastVisitIso]
  );

  useEffect(() => {
    fetch('/api/admin/internal', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((json: { isInternal?: boolean } | null) => {
        if (json && typeof json.isInternal === 'boolean') {
          setDeviceMarkedInternal(json.isInternal);
        }
      })
      .catch(() => {});
  }, []);

  const handleMarkDeviceInternal = async () => {
    if (markingInternal) return;
    setMarkingInternal(true);
    try {
      const res = await fetch('/api/admin/internal', { method: 'POST' });
      if (res.ok) {
        setDeviceMarkedInternal(true);
      }
    } finally {
      setMarkingInternal(false);
    }
  };

  useEffect(() => {
    if (subTab === 'live') return;
    const controller = new AbortController();
    void loadAnalytics(days, controller.signal, {
      hideSuspect,
      showInternal,
      date: selectedDate,
      since: sinceLastVisit ? lastVisitIso : null,
    });
    return () => controller.abort();
  }, [days, selectedDate, sinceLastVisit, lastVisitIso, subTab, hideSuspect, showInternal, loadAnalytics]);

  const ctrInsights = useMemo(() => {
    const list = (data?.topWorksheets ?? [])
      .filter((w) => w.totalViews >= 3)
      .map((w) => ({
        ...w,
        ctr: w.totalViews > 0 ? Math.round((w.downloads / w.totalViews) * 100) : 0,
      }));
    const lowCtr = [...list]
      .filter((w) => w.ctr < 25)
      .sort((a, b) => a.ctr - b.ctr || b.totalViews - a.totalViews)
      .slice(0, 8);
    const highCtr = [...list]
      .sort((a, b) => b.ctr - a.ctr || b.downloads - a.downloads)
      .slice(0, 6);
    return { lowCtr, highCtr };
  }, [data]);

  const maxDailyViews = useMemo(() => {
    if (!data?.dailyTrend.length) return 1;
    return Math.max(1, ...data.dailyTrend.map((d) => d.views));
  }, [data]);

  const totalSectionViews = useMemo(() => {
    if (!data?.sections.length) return 1;
    return Math.max(
      1,
      data.sections.reduce((acc, s) => acc + s.views, 0)
    );
  }, [data]);

  const totalDeviceViews = useMemo(() => {
    if (!data?.devices.length) return 1;
    return Math.max(
      1,
      data.devices.reduce((acc, d) => acc + d.views, 0)
    );
  }, [data]);

  const peakDay = useMemo(() => {
    if (!data?.dailyTrend.length) return null;
    return data.dailyTrend.reduce((best, cur) => (cur.views > best.views ? cur : best));
  }, [data]);

  const totalDownloadsAll =
    (data?.overview.worksheetDownloadsTotal ?? 0) + (data?.overview.toolDownloadsTotal ?? 0);

  return (
    <div className="space-y-6">
      {/* Analitik Alt Sekme Seçici */}
      <div className="inline-flex flex-wrap items-center gap-1.5 bg-white border border-slate-200 rounded-2xl p-1.5">
        <button
          type="button"
          onClick={() => setSubTab('overview')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            subTab === 'overview'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <BarChart3 className="w-3.5 h-3.5" />
          <span>Genel Analitik</span>
        </button>

        <button
          type="button"
          onClick={() => setSubTab('engagement')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            subTab === 'engagement'
              ? 'bg-[#2E6B6B] text-white shadow-xs'
              : 'text-slate-600 hover:bg-[#F0F7F7] hover:text-[#2E6B6B]'
          }`}
        >
          <Volume2 className="w-3.5 h-3.5" />
          <span>QR &amp; Oyunlar</span>
        </button>

        <button
          type="button"
          onClick={() => setSubTab('live')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            subTab === 'live'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-emerald-50 hover:text-emerald-800'
          }`}
        >
          <Radio className="w-3.5 h-3.5" />
          <span>Canlı Ziyaretçiler</span>
          <span
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold tabular-nums ${
              subTab === 'live'
                ? 'bg-white/20 text-white'
                : (liveCount ?? 0) > 0
                ? 'bg-emerald-100 text-emerald-700'
                : 'bg-slate-100 text-slate-500'
            }`}
          >
            {(liveCount ?? 0) > 0 && (
              <span
                className={`w-1.5 h-1.5 rounded-full animate-pulse ${
                  subTab === 'live' ? 'bg-white' : 'bg-emerald-500'
                }`}
              />
            )}
            {liveCount ?? 0}
          </span>
        </button>
      </div>

      {subTab === 'live' ? (
        <AdminLiveTab onLiveCountChange={onLiveCountChange} />
      ) : subTab === 'engagement' ? (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-[#F0F7F7] text-[#2E6B6B] flex items-center justify-center">
                  <Volume2 className="w-4 h-4" />
                </div>
                <h2 className="text-lg font-extrabold text-slate-900 font-heading">
                  QR Ses Kartları &amp; WebGL Oyun Etkileşim Kokpiti
                </h2>
              </div>
              <p className="text-xs text-slate-500">
                /listen QR okutmaları, kelime dinleme sayıları, Play All / Listen &amp; Find etkileşimleri ve /games WebGL oyun metrikleri.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-xl bg-slate-100 p-1">
                {DAY_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      setSinceLastVisit(false);
                      setSelectedDate('');
                      setDays(opt.value);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      !sinceLastVisit && !selectedDate && days === opt.value
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                disabled={!lastVisitIso}
                onClick={() => {
                  setSelectedDate('');
                  setSinceLastVisit((v) => !v);
                }}
                title={
                  lastVisitIso
                    ? `Son giriş: ${formatShortTime(lastVisitIso)}`
                    : 'Bir sonraki girişinizden itibaren aktif olur'
                }
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                  sinceLastVisit
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                <span>Son Girişten Beri</span>
              </button>
              <div className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1">
                <input
                  type="date"
                  value={selectedDate}
                  max={new Date().toLocaleDateString('en-CA')}
                  onChange={(e) => {
                    setSinceLastVisit(false);
                    setSelectedDate(e.target.value);
                  }}
                  aria-label="Tek gün seç"
                  className="text-xs font-bold text-slate-700 bg-transparent focus:outline-none cursor-pointer"
                />
                {selectedDate && (
                  <button
                    type="button"
                    onClick={() => setSelectedDate('')}
                    title="Tarih filtresini temizle"
                    className="text-xs font-bold text-slate-400 hover:text-slate-700 px-1"
                  >
                    ×
                  </button>
                )}
              </div>
            </div>
          </div>

          {loading && !data ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-xs text-slate-500">
              Etkileşim verileri yükleniyor...
            </div>
          ) : data ? (
            <>
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-1">
                  <span className="text-[11px] font-bold text-slate-500 uppercase">/listen Görüntüleme</span>
                  <p className="text-2xl font-extrabold text-slate-900 tabular-nums">{data.engagement.listenViews}</p>
                  <span className="text-[11px] text-slate-400">{data.engagement.listenSessions} oturum</span>
                </div>
                <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-1">
                  <span className="text-[11px] font-bold text-slate-500 uppercase">Kelime Dinleme</span>
                  <p className="text-2xl font-extrabold text-[#2E6B6B] tabular-nums">{data.engagement.wordPlays}</p>
                  <span className="text-[11px] text-slate-400">Tekil kart tıklama</span>
                </div>
                <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-1">
                  <span className="text-[11px] font-bold text-slate-500 uppercase">Play All / Quiz</span>
                  <p className="text-2xl font-extrabold text-indigo-700 tabular-nums">
                    {data.engagement.playAllCount} / {data.engagement.quizCorrects}
                  </p>
                  <span className="text-[11px] text-slate-400">Sıralı oku / Doğru bilme</span>
                </div>
                <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-1">
                  <span className="text-[11px] font-bold text-slate-500 uppercase">QR PNG İndirme</span>
                  <p className="text-2xl font-extrabold text-amber-700 tabular-nums">{data.engagement.qrDownloads}</p>
                  <span className="text-[11px] text-slate-400">Öğretmen paylaşımı</span>
                </div>
                <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-1">
                  <span className="text-[11px] font-bold text-slate-500 uppercase">/games Görüntüleme</span>
                  <p className="text-2xl font-extrabold text-slate-900 tabular-nums">{data.engagement.gameViews}</p>
                  <span className="text-[11px] text-slate-400">{data.engagement.gameSessions} oturum</span>
                </div>
                <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-1">
                  <span className="text-[11px] font-bold text-slate-500 uppercase">Oyun Başlat / Bitir</span>
                  <p className="text-2xl font-extrabold text-emerald-700 tabular-nums">
                    {data.engagement.gameStarts} / {data.engagement.gameCompletes}
                  </p>
                  <span className="text-[11px] text-slate-400">WebGL etkileşimi</span>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                  <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                    <Volume2 className="w-4 h-4 text-[#2E6B6B]" />
                    <h3 className="text-sm font-bold text-slate-900 font-heading">
                      En Çok Dinlenen Kelimeler
                    </h3>
                  </div>
                  {data.engagement.topWords.length > 0 ? (
                    <div className="space-y-2 max-h-72 overflow-y-auto">
                      {data.engagement.topWords.map((w, idx) => (
                        <div key={w.word} className="flex items-center justify-between text-xs py-1 border-b border-slate-50">
                          <span className="font-semibold text-slate-800">
                            {idx + 1}. {w.word}
                          </span>
                          <span className="font-bold text-[#2E6B6B] tabular-nums">{w.plays} dinleme</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500 py-6 text-center">Henüz kelime dinleme kaydı yok.</p>
                  )}
                </section>

                <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                  <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                    <Layers className="w-4 h-4 text-indigo-600" />
                    <h3 className="text-sm font-bold text-slate-900 font-heading">
                      Popüler /listen Sayfaları
                    </h3>
                  </div>
                  {data.engagement.topListenPages.length > 0 ? (
                    <div className="space-y-2 max-h-72 overflow-y-auto">
                      {data.engagement.topListenPages.map((p) => (
                        <div key={p.path} className="flex items-center justify-between text-xs py-1 border-b border-slate-50">
                          <span className="font-mono text-slate-700 truncate pr-2">{p.path}</span>
                          <span className="font-bold text-slate-900 tabular-nums shrink-0">
                            {p.views} ({p.sessions} otr.)
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500 py-6 text-center">Henüz /listen trafiği yok.</p>
                  )}
                </section>

                <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                  <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                    <Gamepad2 className="w-4 h-4 text-emerald-600" />
                    <h3 className="text-sm font-bold text-slate-900 font-heading">
                      WebGL Oyun Performansı
                    </h3>
                  </div>
                  {data.engagement.topGames.length > 0 ? (
                    <div className="space-y-2 max-h-72 overflow-y-auto">
                      {data.engagement.topGames.map((g) => (
                        <div key={g.slug} className="flex items-center justify-between text-xs py-1.5 border-b border-slate-50">
                          <span className="font-semibold text-slate-800">{g.slug}</span>
                          <span className="text-slate-600 tabular-nums">
                            {g.views} gör. · {g.starts} başla · {g.completes} bitir
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500 py-6 text-center">
                      Henüz oyun verisi yok. Oyunlarda <code className="text-[10px]">trackInteraction(&apos;game&apos;, &apos;game_start&apos;, slug)</code> çağırabilirsin.
                    </p>
                  )}
                </section>
              </div>

              {/* Zaman Damgalı Ses / QR & Oyun Hareketleri */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-2">
                      <Volume2 className="w-4 h-4 text-[#2E6B6B]" />
                      <h3 className="text-sm font-bold text-slate-900 font-heading">
                        Son Ses &amp; QR Hareketleri (Tarih / Saat)
                      </h3>
                    </div>
                    <span className="text-[11px] text-slate-400">Son 30</span>
                  </div>
                  {data.engagement.recentListenEvents.length > 0 ? (
                    <div className="space-y-1.5 max-h-72 overflow-y-auto">
                      {data.engagement.recentListenEvents.map((ev, idx) => {
                        const actionLabel =
                          ev.action === 'word_play'
                            ? 'Kelime Dinledi'
                            : ev.action === 'play_all'
                              ? 'Play All'
                              : ev.action === 'quiz_start'
                                ? 'Quiz Başladı'
                                : ev.action === 'quiz_correct'
                                  ? 'Quiz Doğru'
                                  : ev.action === 'qr_download'
                                    ? 'QR İndirdi'
                                    : ev.action;
                        return (
                          <div
                            key={`${ev.createdAt}-${ev.target}-${idx}`}
                            className="flex items-center justify-between gap-2 text-xs py-1.5 border-b border-slate-50"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#F0F7F7] text-[#2E6B6B] shrink-0">
                                {actionLabel}
                              </span>
                              <span className="font-semibold text-slate-800 truncate">
                                {ev.target}
                              </span>
                            </div>
                            <span className="text-[11px] text-slate-500 tabular-nums shrink-0">
                              {formatShortTime(ev.createdAt)}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500 py-6 text-center">
                      Seçili aralıkta ses/QR hareketi yok.
                    </p>
                  )}
                </section>

                <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-2">
                      <Gamepad2 className="w-4 h-4 text-emerald-600" />
                      <h3 className="text-sm font-bold text-slate-900 font-heading">
                        Son Oyun Hareketleri (Tarih / Saat)
                      </h3>
                    </div>
                    <span className="text-[11px] text-slate-400">Son 30</span>
                  </div>
                  {data.engagement.recentGameActivity.length > 0 ? (
                    <div className="space-y-1.5 max-h-72 overflow-y-auto">
                      {data.engagement.recentGameActivity.map((ev, idx) => {
                        const actionLabel =
                          ev.type === 'view'
                            ? 'Açtı'
                            : ev.action === 'game_start'
                              ? 'Başlattı'
                              : ev.action === 'game_complete'
                                ? 'Bitirdi'
                                : ev.action;
                        return (
                          <div
                            key={`${ev.createdAt}-${ev.slug}-${idx}`}
                            className="flex items-center justify-between gap-2 text-xs py-1.5 border-b border-slate-50"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                                  ev.type === 'event'
                                    ? 'bg-emerald-50 text-emerald-700'
                                    : 'bg-slate-100 text-slate-700'
                                }`}
                              >
                                {actionLabel}
                              </span>
                              <span className="font-semibold text-slate-800 truncate">
                                {ev.slug === '_hub' ? 'Games Hub (/games)' : ev.slug}
                              </span>
                              {(ev.country || ev.deviceType) && (
                                <span className="text-[10px] text-slate-400 shrink-0">
                                  {[ev.country, ev.deviceType].filter(Boolean).join(' · ')}
                                  {ev.durationSec && ev.durationSec > 0 ? ` · ${formatDuration(ev.durationSec)}` : ''}
                                </span>
                              )}
                            </div>
                            <span className="text-[11px] text-slate-500 tabular-nums shrink-0">
                              {formatShortTime(ev.createdAt)}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500 py-6 text-center">
                      Seçili aralıkta oyun hareketi yok.
                    </p>
                  )}
                </section>
              </div>

              {/* My Classes (Sınıf Listeleri) Analitiği */}
              <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-[#2E6B6B]" />
                    <h3 className="text-sm font-bold text-slate-900 font-heading">
                      My Classes (Sınıf Oluşturma &amp; Kullanım)
                    </h3>
                  </div>
                  <span className="text-[11px] text-slate-400">
                    COPPA uyumlu · Öğrenci isimleri kaydedilmez, yalnızca sınıf/öğrenci sayıları tutulur
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5 space-y-1">
                    <span className="text-[11px] font-bold text-slate-500 uppercase">Oluşturulan Sınıf</span>
                    <p className="text-2xl font-extrabold text-[#2E6B6B] tabular-nums">
                      {data.engagement.classes.created}
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5 space-y-1">
                    <span className="text-[11px] font-bold text-slate-500 uppercase">Güncelle / Sil</span>
                    <p className="text-2xl font-extrabold text-slate-900 tabular-nums">
                      {data.engagement.classes.updated} / {data.engagement.classes.deleted}
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5 space-y-1">
                    <span className="text-[11px] font-bold text-slate-500 uppercase">Ort. Öğrenci</span>
                    <p className="text-2xl font-extrabold text-indigo-700 tabular-nums">
                      {data.engagement.classes.avgStudents}
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5 space-y-1">
                    <span className="text-[11px] font-bold text-slate-500 uppercase">Dışa / İçe Aktar</span>
                    <p className="text-2xl font-extrabold text-amber-700 tabular-nums">
                      {data.engagement.classes.exported} / {data.engagement.classes.imported}
                    </p>
                  </div>
                </div>

                {data.engagement.classes.recentEvents.length > 0 ? (
                  <div className="space-y-1.5 max-h-60 overflow-y-auto pt-1">
                    {data.engagement.classes.recentEvents.map((ev, idx) => {
                      const label =
                        ev.action === 'class_create'
                          ? 'Yeni sınıf oluşturuldu'
                          : ev.action === 'class_update'
                            ? 'Sınıf güncellendi'
                            : ev.action === 'class_delete'
                              ? 'Sınıf silindi'
                              : ev.action === 'class_import'
                                ? 'Sınıf içe aktarıldı'
                                : ev.action === 'class_export'
                                  ? `Yedek alındı (${ev.target})`
                                  : ev.action;
                      return (
                        <div
                          key={`${ev.createdAt}-${idx}`}
                          className="flex items-center justify-between text-xs py-1.5 border-b border-slate-50"
                        >
                          <span className="font-semibold text-slate-800">{label}</span>
                          <span className="text-slate-500 tabular-nums">
                            {ev.studentCount !== null ? `${ev.studentCount} öğrenci · ` : ''}
                            {ev.totalClasses !== null ? `${ev.totalClasses} sınıf · ` : ''}
                            {formatShortTime(ev.createdAt)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 py-4 text-center">
                    Seçili aralıkta henüz sınıf oluşturma/düzenleme kaydı yok.
                  </p>
                )}
              </section>

              {/* What's New Duyuru Kartı Performansı */}
              <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <MousePointerClick className="w-4 h-4 text-[#F2B544]" />
                    <h3 className="text-sm font-bold text-slate-900 font-heading">
                      Duyuru Kartı (What&apos;s New) Performansı
                    </h3>
                  </div>
                  <span className="text-[11px] text-slate-400">
                    Gösterim · Linke Tıklama · Kapatma
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5 space-y-1">
                    <span className="text-[11px] font-bold text-slate-500 uppercase">Gösterim</span>
                    <p className="text-2xl font-extrabold text-slate-900 tabular-nums">
                      {data.engagement.whatsNew.shown}
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5 space-y-1">
                    <span className="text-[11px] font-bold text-slate-500 uppercase">Linke Tıklama</span>
                    <p className="text-2xl font-extrabold text-[#2E6B6B] tabular-nums">
                      {data.engagement.whatsNew.clicks}
                      {data.engagement.whatsNew.shown > 0 && (
                        <span className="text-xs font-bold text-slate-500 ml-1.5">
                          (%{Math.round((data.engagement.whatsNew.clicks / data.engagement.whatsNew.shown) * 100)})
                        </span>
                      )}
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5 space-y-1">
                    <span className="text-[11px] font-bold text-slate-500 uppercase">Kapatıldı (X)</span>
                    <p className="text-2xl font-extrabold text-amber-700 tabular-nums">
                      {data.engagement.whatsNew.dismissals}
                    </p>
                  </div>
                </div>

                {data.engagement.whatsNew.recentEvents.length > 0 ? (
                  <div className="space-y-1.5 max-h-52 overflow-y-auto pt-1">
                    {data.engagement.whatsNew.recentEvents.map((ev, idx) => {
                      const label =
                        ev.action === 'click'
                          ? 'Linke Gitti'
                          : ev.action === 'dismiss'
                            ? 'Kapattı (X)'
                            : ev.action === 'shown'
                              ? 'Gösterildi'
                              : ev.action;
                      return (
                        <div
                          key={`${ev.createdAt}-${idx}`}
                          className="flex items-center justify-between text-xs py-1.5 border-b border-slate-50"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                                ev.action === 'click'
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : ev.action === 'dismiss'
                                    ? 'bg-amber-50 text-amber-700'
                                    : 'bg-slate-100 text-slate-700'
                              }`}
                            >
                              {label}
                            </span>
                            <span className="font-mono text-[11px] text-slate-600 truncate">
                              {ev.target}
                            </span>
                          </div>
                          <span className="text-slate-500 tabular-nums shrink-0">
                            {formatShortTime(ev.createdAt)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 py-4 text-center">
                    Seçili aralıkta henüz What&apos;s New etkileşimi yok.
                  </p>
                )}
              </section>
            </>
          ) : null}
        </div>
      ) : (
        <>
          {/* Üst Başlık ve Tarih Filtreleri */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <BarChart3 className="w-4 h-4" />
            </div>
            <h2 className="text-lg font-extrabold text-slate-900 font-heading">
              Detaylı Site Analitiği
            </h2>
          </div>
          <p className="text-xs text-slate-500">
            Çerez kullanmayan Neon veritabanı kaydı · Bot/headless filtreli trafik, ülke, UTM, bölüm ve oturum akışı.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl bg-slate-100 p-1">
            {DAY_OPTIONS.map((opt) => {
              const active = !sinceLastVisit && !selectedDate && days === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    setSinceLastVisit(false);
                    setSelectedDate('');
                    setDays(opt.value);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            disabled={!lastVisitIso}
            onClick={() => {
              setSelectedDate('');
              setSinceLastVisit((v) => !v);
            }}
            title={
              lastVisitIso
                ? `Son giriş: ${formatShortTime(lastVisitIso)}`
                : 'Bir sonraki girişinizden itibaren aktif olur'
            }
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
              sinceLastVisit
                ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>
              {sinceLastVisit && lastVisitIso
                ? `${formatShortTime(lastVisitIso)}'den beri`
                : 'Son Girişten Beri'}
            </span>
          </button>

          {lastVisitIso && (
            <button
              type="button"
              onClick={handleMarkVisitNow}
              title="Son giriş işaretini şu ana çek"
              className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-[11px] font-bold text-slate-600 transition-colors cursor-pointer"
            >
              <span>Şimdiyi İşaretle</span>
            </button>
          )}

          <div className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5">
            <input
              type="date"
              value={selectedDate}
              max={new Date().toLocaleDateString('en-CA')}
              onChange={(e) => {
                setSinceLastVisit(false);
                setSelectedDate(e.target.value);
              }}
              aria-label="Tek gün seç"
              className="text-xs font-bold text-slate-700 bg-transparent focus:outline-none cursor-pointer"
            />
            {selectedDate && (
              <button
                type="button"
                onClick={() => setSelectedDate('')}
                title="Tarih filtresini temizle"
                className="text-xs font-bold text-slate-400 hover:text-slate-700 px-1"
              >
                ×
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => void loadAnalytics(days)}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Yenile
          </button>
        </div>

        {/* Bot / Internal Filtre Barı */}
        <div className="w-full pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={hideSuspect}
                onChange={(e) => setHideSuspect(e.target.checked)}
                className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span>Hide suspected bots</span>
              {(data?.overview.suspectViewsCount ?? 0) > 0 && (
                <span className="px-1.5 py-0.5 rounded-md bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-bold tabular-nums">
                  {data?.overview.suspectViewsCount}
                </span>
              )}
            </label>

            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={showInternal}
                onChange={(e) => setShowInternal(e.target.checked)}
                className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span>Show internal traffic</span>
              {(data?.overview.internalViewsCount ?? 0) > 0 && (
                <span className="px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-600 border border-slate-200 text-[10px] font-bold tabular-nums">
                  {data?.overview.internalViewsCount}
                </span>
              )}
            </label>
          </div>

          <button
            type="button"
            onClick={() => void handleMarkDeviceInternal()}
            disabled={markingInternal}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
              deviceMarkedInternal
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
            }`}
          >
            <span>
              {markingInternal
                ? 'Saving...'
                : deviceMarkedInternal
                ? 'Device marked as internal (ke_internal=1)'
                : 'Mark this device as internal'}
            </span>
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 flex items-center justify-between gap-3">
          <p className="text-xs font-semibold text-rose-700">{error}</p>
          <button
            type="button"
            onClick={() => void loadAnalytics(days)}
            className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 cursor-pointer"
          >
            Tekrar Dene
          </button>
        </div>
      )}

      {loading && !data ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 flex flex-col items-center justify-center gap-3 text-slate-500">
          <Loader2 className="w-6 h-6 animate-spin text-indigo-600" />
          <p className="text-xs font-semibold">Analitik verileri Neon veritabanından okunuyor…</p>
        </div>
      ) : data ? (
        <>
          {/* 6 KPI Kartı */}
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-1.5">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-[11px] font-bold uppercase tracking-wider">Görüntülenme</span>
                <Eye className="w-4 h-4 text-indigo-500" />
              </div>
              <p className="text-2xl font-extrabold text-slate-900 tabular-nums">
                {data.overview.totalViews.toLocaleString('tr-TR')}
              </p>
              <p className="text-[11px] text-slate-500">
                Bugün <strong className="text-slate-700">{data.overview.todayViews}</strong> giriş
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-1.5">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-[11px] font-bold uppercase tracking-wider">Tekil Oturum</span>
                <Users className="w-4 h-4 text-[#2E6B6B]" />
              </div>
              <p className="text-2xl font-extrabold text-slate-900 tabular-nums">
                {data.overview.uniqueSessions.toLocaleString('tr-TR')}
              </p>
              <p className="text-[11px] text-slate-500">
                Bugün <strong className="text-slate-700">{data.overview.todaySessions}</strong> oturum
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-1.5">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-[11px] font-bold uppercase tracking-wider">Sayfa / Oturum</span>
                <MousePointerClick className="w-4 h-4 text-amber-500" />
              </div>
              <p className="text-2xl font-extrabold text-slate-900 tabular-nums">
                {data.overview.avgPagesPerSession.toFixed(1)}
              </p>
              <p className="text-[11px] text-slate-500">
                Tek sayfa oranı <strong className="text-slate-700">%{data.overview.bounceRatePct}</strong>
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-1.5">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-[11px] font-bold uppercase tracking-wider">Ort. Süre</span>
                <Clock className="w-4 h-4 text-sky-500" />
              </div>
              <p className="text-2xl font-extrabold text-slate-900 tabular-nums">
                {formatDuration(data.overview.avgDurationSec)}
              </p>
              <p className="text-[11px] text-slate-500">Sayfa başı aktif süre</p>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-1.5">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-[11px] font-bold uppercase tracking-wider">
                  Toplam İndirme (Tüm Zamanlar)
                </span>
                <Download className="w-4 h-4 text-emerald-600" />
              </div>
              <p className="text-2xl font-extrabold text-slate-900 tabular-nums">
                {totalDownloadsAll.toLocaleString('tr-TR')}
              </p>
              <p className="text-[11px] text-slate-500">
                {data.overview.worksheetDownloadsTotal} kağıt · {data.overview.toolDownloadsTotal} araç
                {' · '}
                <span className="font-semibold text-emerald-700">
                  Dönem: {(data.overview.periodWorksheetDownloads ?? ((data.downloadFunnel?.onsiteDownloads ?? 0) + (data.downloadFunnel?.directCdnPdfHits ?? 0))).toLocaleString('tr-TR')} kağıt · {(data.overview.periodToolDownloads ?? 0).toLocaleString('tr-TR')} araç
                </span>
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-1.5">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-[11px] font-bold uppercase tracking-wider">Bülten Abonesi</span>
                <Activity className="w-4 h-4 text-rose-500" />
              </div>
              <p className="text-2xl font-extrabold text-slate-900 tabular-nums">
                {data.overview.subscribersTotal.toLocaleString('tr-TR')}
              </p>
              <p className="text-[11px] text-slate-500">
                Toplam kayıtlı ·{' '}
                <span className="font-semibold text-rose-600">
                  Dönem: +{(data.overview.periodNewSubscribers ?? 0).toLocaleString('tr-TR')}
                </span>
              </p>
            </div>
          </div>

          {/* Günlük Trafik Grafiği */}
          <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900 font-heading">
                  Günlük Ziyaret Trendi
                </h3>
                <p className="text-[11px] text-slate-500">
                  Seçili dönemdeki günlük sayfa görüntülenme ve tekil oturum dağılımı
                </p>
              </div>
              {peakDay && (
                <span className="text-[11px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2.5 py-1 rounded-lg">
                  Zirve: {peakDay.date} · {peakDay.views} giriş ({peakDay.sessions} oturum)
                </span>
              )}
            </div>

            {data.dailyTrend.length > 0 ? (
              <div className="space-y-3">
                <div className="flex items-end gap-1.5 h-44 pt-4 pb-1 overflow-x-auto">
                  {data.dailyTrend.map((day) => {
                    const heightPct = Math.max(6, Math.round((day.views / maxDailyViews) * 100));
                    return (
                      <div
                        key={day.date}
                        className="flex-1 min-w-[20px] h-full flex flex-col items-center justify-end gap-1 group"
                        title={`${day.date}: ${day.views} görüntülenme · ${day.sessions} oturum`}
                      >
                        <span className="text-[10px] font-bold text-slate-600 tabular-nums opacity-75 group-hover:opacity-100">
                          {day.views}
                        </span>
                        <div className="w-full max-w-[34px] flex-1 flex items-end">
                          <div
                            className="w-full rounded-t-md bg-indigo-500 group-hover:bg-indigo-600 transition-all"
                            style={{ height: `${heightPct}%` }}
                          />
                        </div>
                        <span className="text-[10px] font-mono text-slate-400 whitespace-nowrap">
                          {day.date.slice(5)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-500 py-8 text-center">
                Seçili aralıkta günlük ziyaret verisi bulunamadı.
              </p>
            )}
          </section>

          {/* Worksheet İndirme Hunisi & Kaynak Kırılımı */}
          {data.downloadFunnel && (
            <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <Download className="w-4 h-4 text-[#2E6B6B]" />
                  <h3 className="text-sm font-bold text-slate-900 font-heading">
                    Worksheet İndirme Hunisi (Seçili Dönem)
                  </h3>
                </div>
                <span className="text-[11px] font-semibold text-slate-500">
                  Direct / CDN PDF Hits:{' '}
                  <strong className="text-slate-900 tabular-nums">
                    {data.downloadFunnel.directCdnPdfHits}
                  </strong>
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                  <p className="text-[11px] font-semibold text-slate-500">Detay Görüntüleme</p>
                  <p className="text-xl font-extrabold text-slate-900 tabular-nums mt-0.5">
                    {data.downloadFunnel.detailViews}
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-[#F0F7F7] border border-[#d0e3e3]">
                  <p className="text-[11px] font-semibold text-[#2E6B6B]">CTA Tıklama</p>
                  <p className="text-xl font-extrabold text-[#2E6B6B] tabular-nums mt-0.5">
                    {data.downloadFunnel.ctaClicks}
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200/80">
                  <p className="text-[11px] font-semibold text-emerald-700">Site İçi İndirme</p>
                  <p className="text-xl font-extrabold text-emerald-800 tabular-nums mt-0.5">
                    {data.downloadFunnel.onsiteDownloads}
                    {data.downloadFunnel.detailViews > 0 && (
                      <span className="text-xs font-bold ml-1.5 opacity-80">
                        (%{Math.round((data.downloadFunnel.onsiteDownloads / data.downloadFunnel.detailViews) * 100)})
                      </span>
                    )}
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200/80">
                  <p className="text-[11px] font-semibold text-amber-800">Direct / CDN PDF Hits</p>
                  <p className="text-xl font-extrabold text-amber-900 tabular-nums mt-0.5">
                    {data.downloadFunnel.directCdnPdfHits}
                  </p>
                </div>
              </div>

              {(data.downloadFunnel.bySource.length > 0 ||
                data.downloadFunnel.recentDownloads.length > 0) && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  <div className="space-y-2">
                    <p className="text-xs font-bold text-slate-700">Kaynak &amp; Format Kırılımı</p>
                    <div className="flex flex-wrap gap-1.5">
                      {data.downloadFunnel.bySource.map((s) => (
                        <span
                          key={s.source}
                          className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-[11px] font-bold tabular-nums"
                        >
                          {s.source}: {s.count}
                        </span>
                      ))}
                      {data.downloadFunnel.byVariantPaper.map((vp) => (
                        <span
                          key={vp.label}
                          className="px-2.5 py-1 rounded-lg bg-[#F0F7F7] text-[#2E6B6B] text-[11px] font-bold tabular-nums"
                        >
                          {vp.label}: {vp.count}
                        </span>
                      ))}
                    </div>
                  </div>

                  {data.downloadFunnel.recentDownloads.length > 0 && (
                    <div className="space-y-1.5">
                      <p className="text-xs font-bold text-slate-700">Son İndirmeler</p>
                      <div className="max-h-32 overflow-y-auto divide-y divide-slate-100 text-[11px]">
                        {data.downloadFunnel.recentDownloads.map((dl, idx) => (
                          <div
                            key={`${dl.slug}-${dl.createdAt}-${idx}`}
                            className="py-1 flex items-center justify-between gap-2"
                          >
                            <span className="font-semibold text-slate-800 truncate">{dl.slug}</span>
                            <span className="text-slate-500 font-mono shrink-0">
                              {dl.paper}/{dl.variant} · {dl.source}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </section>
          )}

          {/* Bölümler, Kaynaklar, Ülke ve Cihaz */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            {/* Site Bölümleri */}
            <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <Layers className="w-4 h-4 text-[#2E6B6B]" />
                <h3 className="text-sm font-bold text-slate-900 font-heading">
                  Bölüm Bazlı İlgi Dağılımı
                </h3>
              </div>

              {data.sections.length > 0 ? (
                <div className="space-y-3">
                  {data.sections.map((sec) => {
                    const pct = Math.round((sec.views / totalSectionViews) * 100);
                    return (
                      <div key={sec.section} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-slate-800">{sec.label}</span>
                          <span className="text-[11px] text-slate-600 font-semibold tabular-nums">
                            {sec.views} giriş · {sec.sessions} oturum · %{pct} · Ort.{' '}
                            {sec.avgDurationSec} sn
                          </span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#2E6B6B]"
                            style={{ width: `${Math.max(4, pct)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs text-slate-500 py-6 text-center">Veri yok.</p>
              )}
            </section>

            {/* Trafik Kaynakları & UTM */}
            <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <Globe className="w-4 h-4 text-indigo-600" />
                  <h3 className="text-sm font-bold text-slate-900 font-heading">
                    Trafik Kaynakları &amp; UTM
                  </h3>
                </div>
                <span className="text-[10px] text-slate-400 font-semibold">
                  İlk 25 kaynak
                </span>
              </div>

              {data.sources.length > 0 ? (
                <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                  {data.sources.map((src) => {
                    const isAiGroup =
                      src.source === 'AI' &&
                      Array.isArray(data.aiBreakdown) &&
                      data.aiBreakdown.length > 0;
                    return (
                      <div key={`${src.source}-${src.medium}`}>
                        <div
                          onClick={isAiGroup ? () => setAiExpanded((v) => !v) : undefined}
                          className={`py-2 flex items-center justify-between gap-3 text-xs ${
                            isAiGroup ? 'cursor-pointer hover:bg-slate-50 rounded-lg px-1 -mx-1' : ''
                          }`}
                        >
                          <div className="min-w-0 flex items-center gap-2">
                            <span className="font-semibold text-slate-800 truncate">
                              {src.source}
                            </span>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600 shrink-0">
                              {src.medium}
                            </span>
                            {isAiGroup && (
                              <span className="text-[10px] font-bold text-indigo-600 shrink-0">
                                {aiExpanded ? '▾ Gizle' : `▸ Detay (${data.aiBreakdown!.length})`}
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-600 font-bold tabular-nums shrink-0">
                            {src.views} giriş · {src.sessions} oturum · {src.avgDurationSec} sn
                          </div>
                        </div>

                        {isAiGroup && aiExpanded && (
                          <div className="pl-4 pb-2 space-y-1 bg-slate-50/70 rounded-lg px-3 py-2 mb-1">
                            {data.aiBreakdown!.map((ai) => (
                              <div
                                key={ai.source}
                                className="flex items-center justify-between gap-3 text-[11px]"
                              >
                                <span className="font-medium text-slate-700">{ai.source}</span>
                                <span className="text-slate-500 font-semibold tabular-nums">
                                  {ai.views} giriş · {ai.sessions} oturum · {ai.avgDurationSec} sn
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs text-slate-500 py-6 text-center">Kaynak kaydı yok.</p>
              )}
            </section>

            {/* Ülkeler */}
            <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <Globe className="w-4 h-4 text-emerald-600" />
                  <h3 className="text-sm font-bold text-slate-900 font-heading">
                    Ülke Dağılımı
                  </h3>
                </div>
                <span className="text-[10px] text-slate-400">
                  Yeni ziyaretlerde otomatik kaydedilir
                </span>
              </div>

              {data.countries.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-64 overflow-y-auto">
                  {data.countries.map((c) => (
                    <div
                      key={c.country}
                      className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                    >
                      <span className="font-semibold text-slate-800 truncate">
                        {formatCountryLabel(c.country)}
                      </span>
                      <span className="font-bold text-slate-700 tabular-nums shrink-0 ml-2">
                        {c.views} ({c.sessions} otr.)
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500 py-6 text-center">Henüz ülke verisi yok.</p>
              )}
            </section>

            {/* Cihaz Dağılımı */}
            <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <Monitor className="w-4 h-4 text-sky-600" />
                <h3 className="text-sm font-bold text-slate-900 font-heading">
                  Cihaz Kullanımı (Masaüstü vs Mobil)
                </h3>
              </div>

              {data.devices.length > 0 ? (
                <div className="space-y-4">
                  {data.devices.map((d) => {
                    const pct = Math.round((d.views / totalDeviceViews) * 100);
                    const isMobile = d.deviceType === 'mobile';
                    return (
                      <div key={d.deviceType} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="inline-flex items-center gap-1.5 font-bold text-slate-800">
                            {isMobile ? (
                              <Smartphone className="w-4 h-4 text-amber-500" />
                            ) : (
                              <Monitor className="w-4 h-4 text-indigo-600" />
                            )}
                            {isMobile ? 'Mobil / Tablet' : 'Masaüstü'}
                          </span>
                          <span className="font-bold text-slate-700 tabular-nums">
                            {d.views} giriş · {d.sessions} oturum · %{pct}
                          </span>
                        </div>
                        <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              isMobile ? 'bg-amber-500' : 'bg-indigo-600'
                            }`}
                            style={{ width: `${Math.max(4, pct)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs text-slate-500 py-6 text-center">Cihaz verisi yok.</p>
              )}
            </section>
          </div>

          {/* Araçlar & Çalışma Kağıtları Performansı */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            {/* Öğretmen Araçları */}
            <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <Wrench className="w-4 h-4 text-indigo-600" />
                  <h3 className="text-sm font-bold text-slate-900 font-heading">
                    Öğretmen Araçları Performansı
                  </h3>
                </div>
                <span className="text-[10px] text-slate-400">
                  İndirmeler tüm zamanların toplamıdır
                </span>
              </div>

              {data.toolsPerformance.length > 0 ? (
                <div className="overflow-x-auto max-h-80 overflow-y-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="text-[10px] uppercase text-slate-400 border-b border-slate-100">
                      <tr>
                        <th className="py-2 pr-2 font-bold">Araç</th>
                        <th className="py-2 px-2 font-bold text-right">Giriş</th>
                        <th className="py-2 px-2 font-bold text-right">Oturum</th>
                        <th className="py-2 px-2 font-bold text-right">Ort. Süre</th>
                        <th className="py-2 px-2 font-bold text-right">İndirme</th>
                        <th className="py-2 pl-2 font-bold text-right">CTR %</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {data.toolsPerformance.map((tool) => {
                        const ctr =
                          tool.views > 0 ? Math.round((tool.downloads / tool.views) * 100) : 0;
                        return (
                        <tr key={`${tool.slug}-${tool.path}`} className="hover:bg-slate-50">
                          <td className="py-2 pr-2">
                            <p className="font-semibold text-slate-800">
                              {toolTitleMap.get(tool.slug) || tool.slug}
                            </p>
                            <p className="text-[10px] font-mono text-slate-400">{tool.path}</p>
                          </td>
                          <td className="py-2 px-2 text-right font-bold text-slate-800 tabular-nums">
                            {tool.views}
                          </td>
                          <td className="py-2 px-2 text-right text-slate-600 tabular-nums">
                            {tool.sessions}
                          </td>
                          <td className="py-2 px-2 text-right text-slate-600 tabular-nums">
                            {tool.avgDurationSec} sn
                          </td>
                          <td className="py-2 px-2 text-right font-bold text-emerald-700 tabular-nums">
                            {tool.downloads}
                          </td>
                          <td className="py-2 pl-2 text-right font-bold text-indigo-700 tabular-nums">
                            %{ctr}
                          </td>
                        </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-xs text-slate-500 py-6 text-center">Araç trafiği henüz yok.</p>
              )}
            </section>

            {/* Classroom Songs Performansı */}
            <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <Music className="w-4 h-4 text-rose-600" />
                  <h3 className="text-sm font-bold text-slate-900 font-heading">
                    Classroom Songs Performansı
                  </h3>
                </div>
                <span className="text-[10px] text-slate-400">
                  Görüntülenme · Video Play · Lyrics Yazdırma
                </span>
              </div>

              {data.songsPerformance && data.songsPerformance.length > 0 ? (
                <div className="overflow-x-auto max-h-80 overflow-y-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="text-[10px] uppercase text-slate-400 border-b border-slate-100">
                      <tr>
                        <th className="py-2 pr-2 font-bold">Şarkı</th>
                        <th className="py-2 px-2 font-bold text-right">Giriş</th>
                        <th className="py-2 px-2 font-bold text-right">Oturum</th>
                        <th className="py-2 px-2 font-bold text-right">Ort. Süre</th>
                        <th className="py-2 px-2 font-bold text-right">Video Play</th>
                        <th className="py-2 pl-2 font-bold text-right">Print</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {data.songsPerformance.map((song) => (
                        <tr key={`${song.slug}-${song.path}`} className="hover:bg-slate-50">
                          <td className="py-2 pr-2">
                            <p className="font-semibold text-slate-800">
                              {song.slug === '_hub' ? 'Songs Hub (/songs)' : song.slug}
                            </p>
                            <p className="text-[10px] font-mono text-slate-400">{song.path}</p>
                          </td>
                          <td className="py-2 px-2 text-right font-bold text-slate-800 tabular-nums">
                            {song.views}
                          </td>
                          <td className="py-2 px-2 text-right text-slate-600 tabular-nums">
                            {song.sessions}
                          </td>
                          <td className="py-2 px-2 text-right text-slate-600 tabular-nums">
                            {song.avgDurationSec} sn
                          </td>
                          <td className="py-2 px-2 text-right font-bold text-rose-600 tabular-nums">
                            {song.plays}
                          </td>
                          <td className="py-2 pl-2 text-right font-bold text-teal-700 tabular-nums">
                            {song.prints}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-xs text-slate-500 py-6 text-center">Şarkı trafiği henüz yok.</p>
              )}
            </section>

            {/* En Çok İncelenen Çalışma Kağıtları */}
            <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#2E6B6B]" />
                  <h3 className="text-sm font-bold text-slate-900 font-heading">
                    Çalışma Kağıtları Performansı
                  </h3>
                </div>
                <span className="text-[10px] text-slate-400">İlk 25 çalışma kağıdı</span>
              </div>

              {data.topWorksheets.length > 0 ? (
                <div className="overflow-x-auto max-h-80 overflow-y-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="text-[10px] uppercase text-slate-400 border-b border-slate-100">
                      <tr>
                        <th className="py-2 pr-2 font-bold">Çalışma Kağıdı</th>
                        <th className="py-2 px-2 font-bold text-right">Dönem Gör.</th>
                        <th className="py-2 px-2 font-bold text-right">Toplam Gör.</th>
                        <th className="py-2 px-2 font-bold text-right">PDF İndirme</th>
                        <th className="py-2 pl-2 font-bold text-right">CTR %</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {data.topWorksheets.map((ws) => {
                        const ctr =
                          ws.totalViews > 0 ? Math.round((ws.downloads / ws.totalViews) * 100) : 0;
                        return (
                        <tr key={ws.slug} className="hover:bg-slate-50">
                          <td className="py-2 pr-2 max-w-[230px]">
                            <p className="font-semibold text-slate-800 truncate">{ws.title}</p>
                            <div className="flex items-center gap-1.5 mt-0.5">
                              <span
                                className={`px-1.5 py-0.5 rounded border text-[9px] font-bold uppercase ${
                                  SUBJECT_BADGE_MAP[ws.subject] ||
                                  'bg-slate-50 text-slate-600 border-slate-200'
                                }`}
                              >
                                {ws.subject}
                              </span>
                              <span className="text-[10px] font-mono text-slate-400 truncate">
                                /{ws.slug}
                              </span>
                            </div>
                          </td>
                          <td className="py-2 px-2 text-right font-bold text-indigo-700 tabular-nums">
                            {ws.periodViews}
                          </td>
                          <td className="py-2 px-2 text-right text-slate-600 tabular-nums">
                            {ws.totalViews}
                          </td>
                          <td className="py-2 px-2 text-right font-bold text-emerald-700 tabular-nums">
                            {ws.downloads}
                          </td>
                          <td className="py-2 pl-2 text-right font-bold text-slate-700 tabular-nums">
                            %{ctr}
                          </td>
                        </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-xs text-slate-500 py-6 text-center">Kayıtlı kağıt yok.</p>
              )}
            </section>
          </div>

          {/* Dönüşüm & Düşük İndirme Radarı (Download CTR) */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <section className="bg-white border border-amber-200 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between gap-2 border-b border-amber-100 pb-3">
                <div className="flex items-center gap-2">
                  <TrendingDown className="w-4 h-4 text-amber-600" />
                  <h3 className="text-sm font-bold text-slate-900 font-heading">
                    Düşük İndirme Radarı (CTR &lt; %25)
                  </h3>
                </div>
                <span className="text-[10px] text-slate-500">En az 3 görüntüleme alanlar</span>
              </div>
              {ctrInsights.lowCtr.length > 0 ? (
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {ctrInsights.lowCtr.map((w) => (
                    <div
                      key={w.slug}
                      className="flex items-center justify-between gap-3 py-1.5 px-2.5 rounded-xl bg-amber-50/50 border border-amber-100 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-800 truncate">{w.title}</p>
                        <p className="text-[10px] font-mono text-slate-400 truncate">/{w.slug}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="font-extrabold text-amber-700 tabular-nums">%{w.ctr}</span>
                        <p className="text-[10px] text-slate-500 tabular-nums">
                          {w.downloads} / {w.totalViews} gör.
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500 py-6 text-center">
                  3+ görüntüleme alıp %25 altında kalan düşük dönüşümlü sayfa yok.
                </p>
              )}
            </section>

            <section className="bg-white border border-emerald-200 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between gap-2 border-b border-emerald-100 pb-3">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-emerald-600" />
                  <h3 className="text-sm font-bold text-slate-900 font-heading">
                    En İyi Dönüştüren Çalışma Kağıtları (Yüksek CTR)
                  </h3>
                </div>
                <span className="text-[10px] text-slate-500">Altın konular</span>
              </div>
              {ctrInsights.highCtr.length > 0 ? (
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {ctrInsights.highCtr.map((w) => (
                    <div
                      key={w.slug}
                      className="flex items-center justify-between gap-3 py-1.5 px-2.5 rounded-xl bg-emerald-50/50 border border-emerald-100 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-800 truncate">{w.title}</p>
                        <p className="text-[10px] font-mono text-slate-400 truncate">/{w.slug}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="font-extrabold text-emerald-700 tabular-nums">%{w.ctr}</span>
                        <p className="text-[10px] text-slate-500 tabular-nums">
                          {w.downloads} / {w.totalViews} gör.
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500 py-6 text-center">
                  Henüz yeterli görüntüleme verisi birikmedi.
                </p>
              )}
            </section>
          </div>

          {/* En Çok Ziyaret Edilen Sayfalar & Site İçi Aramalar */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <section className="xl:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <h3 className="text-sm font-bold text-slate-900 font-heading">
                  En Çok Ziyaret Edilen Sayfalar (İlk 30)
                </h3>
              </div>

              {data.topPages.length > 0 ? (
                <div className="overflow-x-auto max-h-80 overflow-y-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="text-[10px] uppercase text-slate-400 border-b border-slate-100">
                      <tr>
                        <th className="py-2 pr-2 font-bold">Sayfa Yolu</th>
                        <th className="py-2 px-2 font-bold text-right">Giriş</th>
                        <th className="py-2 px-2 font-bold text-right">Oturum</th>
                        <th className="py-2 px-2 font-bold text-right">Çıkış</th>
                        <th className="py-2 pl-2 font-bold text-right">Ort. Süre</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {data.topPages.map((pg) => (
                        <tr key={pg.path} className="hover:bg-slate-50">
                          <td className="py-2 pr-2 font-mono text-[11px] text-slate-800 max-w-[280px] truncate">
                            {pg.path}
                          </td>
                          <td className="py-2 px-2 text-right font-bold text-slate-800 tabular-nums">
                            {pg.views}
                          </td>
                          <td className="py-2 px-2 text-right text-slate-600 tabular-nums">
                            {pg.sessions}
                          </td>
                          <td className="py-2 px-2 text-right text-slate-500 tabular-nums">
                            {pg.exits}
                          </td>
                          <td className="py-2 pl-2 text-right font-semibold text-indigo-700 tabular-nums">
                            {pg.avgDurationSec} sn
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-xs text-slate-500 py-6 text-center">Sayfa verisi yok.</p>
              )}
            </section>

            <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <Search className="w-4 h-4 text-amber-500" />
                <h3 className="text-sm font-bold text-slate-900 font-heading">
                  Site İçi Aramalar
                </h3>
              </div>

              {data.topSearches.length > 0 ? (
                <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
                  {data.topSearches.map((s) => (
                    <div key={s.query} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-800 truncate">&ldquo;{s.query}&rdquo;</p>
                        <p className="text-[10px] text-slate-400">
                          Son: {formatShortTime(s.lastSearchedAt)}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {s.zeroResults > 0 && (
                          <span className="px-1.5 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200 text-[10px] font-bold">
                            {s.zeroResults} sonuçsuz
                          </span>
                        )}
                        <span className="font-bold text-slate-700 tabular-nums">{s.count}×</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500 py-6 text-center">
                  Seçili dönemde arama kaydı yok.
                </p>
              )}
            </section>
          </div>

          {/* Ziyaretçi Oturumları (Sayfalı + İndirme Filtreli) */}
          <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-sm font-bold text-slate-900 font-heading">
                    Ziyaretçi Oturumları
                  </h3>
                  <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-bold">
                    {sessionsTotal} oturum
                  </span>
                </div>
                <p className="text-[11px] text-slate-500">
                  Her ziyaretçinin giriş yaptığı sayfa, gezdiği sayfa sayısı, indirme sayısı ve kalış süresi
                </p>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => {
                    const next = !onlyDownloadSessions;
                    setOnlyDownloadSessions(next);
                    void loadSessionsPage(1, next);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                    onlyDownloadSessions
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Sadece İndirme Yapanlar</span>
                </button>
                <span className="text-[10px] text-slate-400">
                  Güncelleme: {formatShortTime(data.generatedAt)}
                </span>
              </div>
            </div>

            {sessionsLoading ? (
              <div className="py-8 text-center text-xs text-slate-500 inline-flex items-center justify-center gap-2 w-full">
                <Loader2 className="w-4 h-4 animate-spin text-[#2E6B6B]" />
                <span>Oturumlar yükleniyor...</span>
              </div>
            ) : sessionsList.length > 0 ? (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="text-[10px] uppercase text-slate-400 border-b border-slate-100">
                      <tr>
                        <th className="py-2 pr-3 font-bold">Zaman</th>
                        <th className="py-2 px-2 font-bold">Ülke / Cihaz</th>
                        <th className="py-2 px-2 font-bold">Kaynak</th>
                        <th className="py-2 px-2 font-bold">Giriş → Çıkış Sayfası</th>
                        <th className="py-2 px-2 font-bold text-right">Sayfa</th>
                        <th className="py-2 px-2 font-bold text-right">İndirme</th>
                        <th className="py-2 pl-2 font-bold text-right">Süre</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {sessionsList.map((ses) => (
                      <tr key={ses.sessionId} className="hover:bg-slate-50">
                        <td className="py-2 pr-3 whitespace-nowrap">
                          <p className="font-semibold text-slate-800">
                            {formatShortTime(ses.lastSeenAt)}
                          </p>
                          {onSelectSession ? (
                            <button
                              type="button"
                              onClick={() => onSelectSession(ses.sessionId)}
                              className="inline-flex items-center gap-1 text-[10px] font-mono text-[#2E6B6B] hover:text-[#225151] underline underline-offset-2"
                              title={`Oturum detayını aç: ${ses.sessionId}`}
                            >
                              <span>{ses.sessionId.slice(0, 12)}</span>
                              <span>→ Detay</span>
                            </button>
                          ) : (
                            <Link
                              href={`/admin?tab=analytics&session=${encodeURIComponent(ses.sessionId)}`}
                              className="inline-flex items-center gap-1 text-[10px] font-mono text-[#2E6B6B] hover:text-[#225151] underline underline-offset-2"
                              title={`Oturum detayını aç: ${ses.sessionId}`}
                            >
                              <span>{ses.sessionId.slice(0, 12)}</span>
                              <span>→ Detay</span>
                            </Link>
                          )}
                        </td>
                        <td className="py-2 px-2 whitespace-nowrap">
                          <span className="inline-flex items-center gap-1 text-slate-700 font-medium">
                            {ses.deviceType === 'mobile' ? (
                              <Smartphone className="w-3.5 h-3.5 text-amber-500" />
                            ) : (
                              <Monitor className="w-3.5 h-3.5 text-indigo-500" />
                            )}
                            {ses.country || '—'}
                          </span>
                        </td>
                        <td className="py-2 px-2 whitespace-nowrap">
                          <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold text-[11px]">
                            {ses.source}
                          </span>
                        </td>
                        <td className="py-2 px-2 font-mono text-[11px] text-slate-700 max-w-[320px]">
                          <div className="truncate">
                            {ses.entryPath}
                            {ses.exitPath !== ses.entryPath ? ` → ${ses.exitPath}` : ''}
                          </div>
                        </td>
                        <td className="py-2 px-2 text-right font-bold text-slate-800 tabular-nums">
                          {ses.pageCount}
                        </td>
                        <td className="py-2 px-2 text-right tabular-nums whitespace-nowrap">
                          {ses.downloadCount > 0 ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold">
                              <Download className="w-3 h-3" />
                              {ses.downloadCount}
                            </span>
                          ) : (
                            <span className="text-slate-300 font-medium">0</span>
                          )}
                        </td>
                        <td className="py-2 pl-2 text-right font-semibold text-indigo-700 tabular-nums whitespace-nowrap">
                          {formatDuration(ses.durationSec)}
                        </td>
                      </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Pagination Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 text-xs">
                  <span className="text-slate-500">
                    Sayfa <strong className="text-slate-800">{sessionsPage}</strong> / {sessionsTotalPages}
                    <span className="text-slate-400 ml-1.5">({sessionsTotal} oturum)</span>
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={sessionsPage <= 1 || sessionsLoading}
                      onClick={() => void loadSessionsPage(sessionsPage - 1, onlyDownloadSessions)}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold disabled:opacity-40 disabled:pointer-events-none transition-colors"
                    >
                      ← Önceki
                    </button>
                    <button
                      type="button"
                      disabled={sessionsPage >= sessionsTotalPages || sessionsLoading}
                      onClick={() => void loadSessionsPage(sessionsPage + 1, onlyDownloadSessions)}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold disabled:opacity-40 disabled:pointer-events-none transition-colors"
                    >
                      Sonraki →
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <p className="text-xs text-slate-500 py-6 text-center">
                {onlyDownloadSessions
                  ? 'Seçili dönemde indirme yapan oturum kaydı bulunamadı.'
                  : 'Seçili dönemde oturum kaydı bulunamadı.'}
              </p>
            )}
          </section>
        </>
      ) : null}
        </>
      )}
    </div>
  );
}
