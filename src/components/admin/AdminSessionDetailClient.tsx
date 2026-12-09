'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  Check,
  Clock,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Gamepad2,
  Globe,
  LogIn,
  LogOut,
  Monitor,
  MousePointerClick,
  RefreshCw,
  ShieldAlert,
  Smartphone,
  Sparkles,
  Volume2,
  Wrench,
} from 'lucide-react';
import type { SessionDetailPayload, SessionDetailTimelineEvent } from '@/lib/db';

function formatDateTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString('tr-TR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  } catch {
    return iso;
  }
}

function formatTimeOnly(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString('tr-TR', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  } catch {
    return iso;
  }
}

function formatDuration(sec: number): string {
  if (!sec || sec <= 0) return '0 sn';
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  if (m === 0) return `${s} sn`;
  if (s === 0) return `${m} dk`;
  return `${m} dk ${s} sn`;
}

function formatOffset(startIso: string, eventIso: string): string {
  const diffSec = Math.max(
    0,
    Math.round((new Date(eventIso).getTime() - new Date(startIso).getTime()) / 1000)
  );
  const m = Math.floor(diffSec / 60);
  const s = diffSec % 60;
  return `+${m}:${String(s).padStart(2, '0')}`;
}

function describeInteraction(ev: SessionDetailTimelineEvent): {
  title: string;
  badge: string;
  badgeClass: string;
  icon: React.ReactNode;
} {
  const cat = ev.category || '';
  const action = ev.action || '';
  const target = ev.target || '';

  if (cat === 'tool_download') {
    return {
      title: `Araç PDF İndirdi: ${target}`,
      badge: 'Araç İndirme',
      badgeClass: 'bg-teal-50 text-teal-800 border-teal-200',
      icon: <Wrench className="w-4 h-4 text-teal-700" />,
    };
  }
  if (cat === 'download_cta') {
    return {
      title: `İndirme Butonuna Tıkladı: ${target}`,
      badge: `CTA (${action})`,
      badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
      icon: <MousePointerClick className="w-4 h-4 text-amber-700" />,
    };
  }
  if (cat === 'game') {
    return {
      title: `Oyun: ${target} (${action})`,
      badge: 'Sınıf Oyunu',
      badgeClass: 'bg-indigo-50 text-indigo-800 border-indigo-200',
      icon: <Gamepad2 className="w-4 h-4 text-indigo-700" />,
    };
  }
  if (cat === 'listen') {
    return {
      title: `Sesli Kart: ${target} (${action})`,
      badge: 'Dinleme',
      badgeClass: 'bg-sky-50 text-sky-800 border-sky-200',
      icon: <Volume2 className="w-4 h-4 text-sky-700" />,
    };
  }
  if (cat === 'whats_new') {
    return {
      title: `Duyuru Kartı (${action}): ${target}`,
      badge: 'What’s New',
      badgeClass: 'bg-purple-50 text-purple-800 border-purple-200',
      icon: <Sparkles className="w-4 h-4 text-purple-700" />,
    };
  }
  return {
    title: `${cat}: ${action} (${target})`,
    badge: 'Etkileşim',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
    icon: <MousePointerClick className="w-4 h-4 text-slate-600" />,
  };
}

export function AdminSessionDetailClient({
  sessionId: propSessionId,
  embedded = false,
  onBack,
}: {
  sessionId?: string;
  embedded?: boolean;
  onBack?: () => void;
}) {
  const searchParams = useSearchParams();
  const rawSessionId = propSessionId ?? searchParams.get('id') ?? '';
  const sessionId = rawSessionId.trim();
  const [data, setData] = useState<SessionDetailPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [unauthorized, setUnauthorized] = useState(false);
  const [copied, setCopied] = useState(false);

  const loadSession = useCallback(async () => {
    setLoading(true);
    setError(null);
    setUnauthorized(false);
    try {
      const res = await fetch(`/api/admin/sessions/${encodeURIComponent(sessionId)}`, {
        cache: 'no-store',
      });
      if (res.status === 401 || res.status === 403) {
        setUnauthorized(true);
        setLoading(false);
        return;
      }
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Oturum detayı yüklenemedi.');
        setLoading(false);
        return;
      }
      setData(json.session as SessionDetailPayload);
    } catch {
      setError('Sunucuya bağlanılamadı.');
    } finally {
      setLoading(false);
    }
  }, [sessionId]);

  useEffect(() => {
    void loadSession();
  }, [loadSession]);

  function handleCopySessionId() {
    navigator.clipboard?.writeText(sessionId).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }).catch(() => {});
  }

  return (
    <div className={embedded ? 'text-slate-900' : 'min-h-screen bg-slate-50 text-slate-900 py-8 px-4 sm:px-6 lg:px-8'}>
      <div className={embedded ? 'space-y-6' : 'max-w-5xl mx-auto space-y-6'}>
        {/* Header / Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs">
          <div className="flex items-center gap-3 min-w-0">
            {onBack ? (
              <button
                type="button"
                onClick={onBack}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors shrink-0"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Analitiğe Dön</span>
              </button>
            ) : (
              <Link
                href="/admin?tab=analytics"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors shrink-0"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Admin Paneline Dön</span>
              </Link>
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-base sm:text-lg font-extrabold text-slate-900 font-heading">
                  Ziyaretçi Oturum Detayı
                </h1>
                {data?.summary?.isOnline && (
                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    Şu an aktif
                  </span>
                )}
                {data?.summary?.isSuspect && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-bold">
                    <ShieldAlert className="w-3 h-3" />
                    Şüpheli Trafik
                  </span>
                )}
                {data?.summary?.isInternal && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-slate-700 text-[11px] font-bold">
                    İç Trafik
                  </span>
                )}
              </div>
              <div className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                <span className="font-mono bg-slate-100 px-2 py-0.5 rounded text-slate-700 truncate max-w-[260px] sm:max-w-none">
                  {sessionId}
                </span>
                <button
                  type="button"
                  onClick={handleCopySessionId}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-[#2E6B6B]"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Kopyalandı' : 'Kopyala'}</span>
                </button>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void loadSession()}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 transition-colors disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Yenile</span>
          </button>
        </div>

        {unauthorized ? (
          <div className="bg-white border border-amber-200 rounded-2xl p-8 text-center space-y-3">
            <p className="text-sm font-bold text-slate-800">
              Bu sayfayı görüntülemek için yönetici oturumu gerekiyor.
            </p>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2E6B6B] text-white text-xs font-bold hover:bg-[#225151]"
            >
              Yönetim Panelinde Giriş Yap
            </Link>
          </div>
        ) : loading ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center text-sm text-slate-500">
            Oturum geçmişi yükleniyor...
          </div>
        ) : error ? (
          <div className="bg-white border border-rose-200 rounded-2xl p-8 text-center space-y-2">
            <p className="text-sm font-bold text-rose-700">{error}</p>
            <p className="text-xs text-slate-500">
              Oturum ID’nin doğru olduğundan emin olun veya Analitik sekmesine dönün.
            </p>
          </div>
        ) : data?.summary ? (
          <>
            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Giriş / Çıkış */}
              <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-wider">
                  <Clock className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Giriş &amp; Çıkış</span>
                </div>
                <div className="space-y-1 text-xs">
                  <p className="flex items-center justify-between gap-2">
                    <span className="text-slate-500 inline-flex items-center gap-1">
                      <LogIn className="w-3 h-3 text-emerald-600" /> Giriş:
                    </span>
                    <span className="font-semibold text-slate-800">
                      {formatDateTime(data.summary.startedAt)}
                    </span>
                  </p>
                  <p className="flex items-center justify-between gap-2">
                    <span className="text-slate-500 inline-flex items-center gap-1">
                      <LogOut className="w-3 h-3 text-rose-500" /> Son/Çıkış:
                    </span>
                    <span className="font-semibold text-slate-800">
                      {formatTimeOnly(data.summary.lastSeenAt)}
                    </span>
                  </p>
                  <p className="flex items-center justify-between gap-2 pt-1 border-t border-slate-100">
                    <span className="text-slate-500">Toplam Süre:</span>
                    <span className="font-extrabold text-indigo-700">
                      {formatDuration(data.summary.totalDurationSec)}
                    </span>
                  </p>
                </div>
              </div>

              {/* Kaynak & Akış */}
              <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-wider">
                  <Globe className="w-3.5 h-3.5 text-teal-600" />
                  <span>Kaynak &amp; Yolculuk</span>
                </div>
                <div className="space-y-1 text-xs">
                  <p className="flex items-center justify-between gap-2">
                    <span className="text-slate-500">Kaynak:</span>
                    <span className="px-2 py-0.5 rounded-full bg-teal-50 text-teal-800 font-bold border border-teal-200">
                      {data.summary.source}
                    </span>
                  </p>
                  {(data.summary.utmSource || data.summary.utmMedium || data.summary.referrerHost) && (
                    <p className="text-[11px] text-slate-500 truncate" title={data.summary.referrerHost || ''}>
                      {data.summary.utmSource ? `utm_source=${data.summary.utmSource}` : ''}
                      {data.summary.utmMedium ? ` · utm_medium=${data.summary.utmMedium}` : ''}
                      {!data.summary.utmSource && data.summary.referrerHost ? `Ref: ${data.summary.referrerHost}` : ''}
                    </p>
                  )}
                  <p className="font-mono text-[11px] text-slate-700 truncate pt-1 border-t border-slate-100" title={data.summary.entryPath}>
                    Giriş: {data.summary.entryPath}
                  </p>
                  <p className="font-mono text-[11px] text-slate-700 truncate" title={data.summary.exitPath}>
                    Çıkış: {data.summary.exitPath}
                  </p>
                </div>
              </div>

              {/* Konum & Cihaz */}
              <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-wider">
                  {data.summary.deviceType === 'mobile' ? (
                    <Smartphone className="w-3.5 h-3.5 text-amber-500" />
                  ) : (
                    <Monitor className="w-3.5 h-3.5 text-indigo-500" />
                  )}
                  <span>Cihaz &amp; Konum</span>
                </div>
                <div className="space-y-1 text-xs">
                  <p className="flex items-center justify-between gap-2">
                    <span className="text-slate-500">Ülke / Şehir:</span>
                    <span className="font-bold text-slate-800">
                      {data.summary.country || '—'}
                      {data.summary.city ? ` · ${data.summary.city}` : ''}
                    </span>
                  </p>
                  <p className="flex items-center justify-between gap-2">
                    <span className="text-slate-500">Cihaz:</span>
                    <span className="font-semibold text-slate-700 capitalize">
                      {data.summary.deviceType}
                    </span>
                  </p>
                  <p className="flex items-center justify-between gap-2 pt-1 border-t border-slate-100">
                    <span className="text-slate-500">Tarayıcı / OS:</span>
                    <span className="font-medium text-slate-700">
                      {[data.summary.browserFamily, data.summary.osFamily].filter(Boolean).join(' / ') || '—'}
                    </span>
                  </p>
                </div>
              </div>

              {/* Etkileşim Özeti */}
              <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-wider">
                  <Download className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Oturum Özeti</span>
                </div>
                <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                  <div className="rounded-xl bg-slate-50 p-2 border border-slate-100">
                    <p className="text-lg font-extrabold text-slate-900 tabular-nums">
                      {data.summary.pageCount}
                    </p>
                    <p className="text-[10px] font-semibold text-slate-500">Sayfa</p>
                  </div>
                  <div className="rounded-xl bg-emerald-50 p-2 border border-emerald-100">
                    <p className="text-lg font-extrabold text-emerald-700 tabular-nums">
                      {data.summary.downloadCount}
                    </p>
                    <p className="text-[10px] font-semibold text-emerald-700">İndirme</p>
                  </div>
                  <div className="rounded-xl bg-indigo-50 p-2 border border-indigo-100">
                    <p className="text-lg font-extrabold text-indigo-700 tabular-nums">
                      {data.summary.interactionCount}
                    </p>
                    <p className="text-[10px] font-semibold text-indigo-700">Etkileşim</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Downloads Quick Summary (if any) */}
            <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <h2 className="text-sm font-bold text-slate-900 font-heading">
                    İndirilen Dosyalar ve Araçlar ({data.downloads.length})
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    Bu oturum sırasında indirilen PDF çalışma kağıtları ve araç çıktıları
                  </p>
                </div>
              </div>

              {data.downloads.length > 0 ? (
                <div className="divide-y divide-slate-100">
                  {data.downloads.map((dl) => (
                    <div key={dl.id} className="py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-7 h-7 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center shrink-0">
                          {dl.kind === 'tool' ? (
                            <Wrench className="w-3.5 h-3.5 text-teal-700" />
                          ) : (
                            <FileText className="w-3.5 h-3.5 text-emerald-700" />
                          )}
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <Link
                              href={dl.kind === 'tool' ? `/tools/${dl.slug}` : `/worksheets/${dl.slug}`}
                              target="_blank"
                              className="font-bold text-slate-900 hover:text-[#2E6B6B] inline-flex items-center gap-1"
                            >
                              <span className="font-mono">{dl.slug}</span>
                              <ExternalLink className="w-3 h-3 text-slate-400" />
                            </Link>
                            {dl.inferred && (
                              <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-500 text-[10px] font-semibold">
                                Eski kayıt eşleşmesi
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-500">
                            {dl.kind === 'tool'
                              ? 'Öğretmen Aracı PDF'
                              : `${(dl.paper || 'letter').toUpperCase()} · ${dl.variant === 'color' ? 'Renkli' : 'Siyah-Beyaz'} · Kaynak: ${dl.source}`}
                          </p>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="font-semibold text-slate-800">{formatTimeOnly(dl.createdAt)}</p>
                        <p className="text-[10px] text-slate-400 font-mono">
                          {formatOffset(data.summary!.startedAt, dl.createdAt)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500 py-3">
                  Bu oturumda kaydedilmiş bir PDF veya araç indirmesi yok.
                </p>
              )}
            </section>

            {/* Full Chronological Timeline */}
            <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <h2 className="text-sm font-bold text-slate-900 font-heading">
                    Kronolojik Oturum Zaman Tüneli ({data.timeline.length} olay)
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    Ziyaretçinin giriş anından çıkış anına kadar adım adım tüm hareketleri
                  </p>
                </div>
              </div>

              <div className="relative pl-6 space-y-3 before:content-[''] before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-px before:bg-slate-200">
                {data.timeline.map((ev) => {
                  const offset = formatOffset(data.summary!.startedAt, ev.createdAt);

                  if (ev.type === 'page_view') {
                    return (
                      <div key={ev.id} className="relative bg-slate-50/70 border border-slate-200/80 rounded-xl p-3">
                        <span className="absolute -left-[22px] top-3.5 w-3.5 h-3.5 rounded-full bg-white border-2 border-[#2E6B6B]" />
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="space-y-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="px-2 py-0.5 rounded-full bg-[#F0F7F7] text-[#2E6B6B] border border-[#cde0e0] text-[10px] font-bold">
                                Sayfa Ziyareti
                              </span>
                              <Link
                                href={ev.path || '/'}
                                target="_blank"
                                className="font-mono text-xs font-bold text-slate-900 hover:text-[#2E6B6B] inline-flex items-center gap-1 break-all"
                              >
                                <span>{ev.path}</span>
                                <ExternalLink className="w-3 h-3 text-slate-400 shrink-0" />
                              </Link>
                              {ev.isExit && (
                                <span className="px-1.5 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200 text-[10px] font-bold">
                                  Çıkış Sinyali
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-slate-500">
                              Kalış süresi: <strong className="text-slate-700">{formatDuration(ev.durationSec || 0)}</strong>
                              {ev.source ? ` · Kaynak: ${ev.source}` : ''}
                            </p>
                          </div>
                          <div className="text-right shrink-0">
                            <p className="text-xs font-semibold text-slate-800">{formatTimeOnly(ev.createdAt)}</p>
                            <p className="text-[10px] font-mono text-slate-400">{offset}</p>
                          </div>
                        </div>
                      </div>
                    );
                  }

                  if (ev.type === 'download') {
                    return (
                      <div key={ev.id} className="relative bg-emerald-50/70 border border-emerald-200 rounded-xl p-3">
                        <span className="absolute -left-[22px] top-3.5 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-white" />
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="space-y-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                                <Download className="w-3 h-3" />
                                PDF İndirme
                              </span>
                              <Link
                                href={`/worksheets/${ev.slug}`}
                                target="_blank"
                                className="font-mono text-xs font-bold text-slate-900 hover:text-emerald-800 inline-flex items-center gap-1"
                              >
                                <span>{ev.slug}</span>
                                <ExternalLink className="w-3 h-3 text-slate-400 shrink-0" />
                              </Link>
                              {ev.inferred && (
                                <span className="px-1.5 py-0.5 rounded bg-white text-slate-500 border border-slate-200 text-[10px] font-semibold">
                                  Eski kayıt eşleşmesi
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-slate-600">
                              {(ev.paper || 'letter').toUpperCase()} · {ev.variant === 'color' ? 'Renkli' : 'Siyah-Beyaz'} · Konum: {ev.source || 'page'}
                            </p>
                          </div>
                          <div className="text-right shrink-0">
                            <p className="text-xs font-semibold text-slate-800">{formatTimeOnly(ev.createdAt)}</p>
                            <p className="text-[10px] font-mono text-slate-500">{offset}</p>
                          </div>
                        </div>
                      </div>
                    );
                  }

                  const info = describeInteraction(ev);
                  return (
                    <div key={ev.id} className="relative bg-white border border-slate-200 rounded-xl p-3">
                      <span className="absolute -left-[22px] top-3.5 w-3.5 h-3.5 rounded-full bg-indigo-500 border-2 border-white" />
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="space-y-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10px] font-bold ${info.badgeClass}`}>
                              {info.icon}
                              {info.badge}
                            </span>
                            <span className="text-xs font-bold text-slate-800 break-all">
                              {info.title}
                            </span>
                          </div>
                          {ev.meta && Object.keys(ev.meta).length > 0 && (
                            <p className="text-[11px] font-mono text-slate-500">
                              {JSON.stringify(ev.meta)}
                            </p>
                          )}
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-xs font-semibold text-slate-800">{formatTimeOnly(ev.createdAt)}</p>
                          <p className="text-[10px] font-mono text-slate-400">{offset}</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </>
        ) : null}
      </div>
    </div>
  );
}
