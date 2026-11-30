'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  Clock,
  ExternalLink,
  Globe,
  Loader2,
  Monitor,
  Pause,
  Play,
  Radio,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Users,
} from 'lucide-react';
import type { LiveAnalyticsPayload } from './admin-types';

function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  if (s < 60) return `${s} sn`;
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return rem > 0 ? `${m} dk ${rem} sn` : `${m} dk`;
}

function formatAgo(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  if (s < 5) return 'Şimdi';
  if (s < 60) return `${s} sn önce`;
  const m = Math.floor(s / 60);
  return `${m} dk önce`;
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

function formatClockTime(iso: string): string {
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

interface AdminLiveTabProps {
  onLiveCountChange?: (count: number) => void;
}

export function AdminLiveTab({ onLiveCountChange }: AdminLiveTabProps) {
  const [data, setData] = useState<LiveAnalyticsPayload | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [autoRefresh, setAutoRefresh] = useState<boolean>(true);

  const loadLive = useCallback(
    async (signal?: AbortSignal) => {
      setError(null);
      try {
        const res = await fetch('/api/admin/analytics/live', {
          cache: 'no-store',
          signal,
        });
        if (!res.ok) {
          const body = (await res.json().catch(() => ({}))) as { error?: string };
          throw new Error(body.error || `Sunucu hatası (${res.status})`);
        }
        const json = (await res.json()) as { live: LiveAnalyticsPayload };
        setData(json.live);
        onLiveCountChange?.(json.live.activeNowCount);
      } catch (err) {
        if ((err as Error).name === 'AbortError') return;
        setError((err as Error).message || 'Canlı veriler alınamadı.');
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [onLiveCountChange]
  );

  useEffect(() => {
    const controller = new AbortController();
    void loadLive(controller.signal);
    return () => controller.abort();
  }, [loadLive]);

  useEffect(() => {
    if (!autoRefresh) return;
    let activeController: AbortController | null = null;

    const tick = () => {
      if (document.visibilityState !== 'visible') return;
      activeController?.abort();
      activeController = new AbortController();
      void loadLive(activeController.signal);
    };

    const timer = window.setInterval(tick, 15_000);
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        tick();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', handleVisibility);
      activeController?.abort();
    };
  }, [autoRefresh, loadLive]);

  return (
    <div className="space-y-6">
      {/* Üst Başlık ve Kontrol Çubuğu */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Radio className="w-4 h-4" />
            </div>
            <h2 className="text-lg font-extrabold text-slate-900 font-heading">
              Canlı Ziyaretçiler
            </h2>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-bold text-emerald-700">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Gerçek Zamanlı
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Şu anda sitede aktif olan anonim oturumlar, bulundukları sayfalar, konum ve anlık cihaz dağılımı.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {data && (
            <span className="text-[11px] font-mono text-slate-500 px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200">
              Son kontrol: {formatClockTime(data.generatedAt)}
            </span>
          )}

          <button
            type="button"
            onClick={() => setAutoRefresh((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
              autoRefresh
                ? 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100'
                : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
            }`}
          >
            {autoRefresh ? (
              <>
                <Pause className="w-3.5 h-3.5" />
                Otomatik Yenile (15 sn)
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" />
                Otomatik Durduruldu
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setLoading(true);
              void loadLive();
            }}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Yenile
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 flex items-center justify-between gap-3">
          <p className="text-xs font-semibold text-rose-700">{error}</p>
          <button
            type="button"
            onClick={() => void loadLive()}
            className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 cursor-pointer"
          >
            Tekrar Dene
          </button>
        </div>
      )}

      {loading && !data ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 flex flex-col items-center justify-center gap-3 text-slate-500">
          <Loader2 className="w-6 h-6 animate-spin text-emerald-600" />
          <p className="text-xs font-semibold">Canlı oturumlar kontrol ediliyor…</p>
        </div>
      ) : data ? (
        <>
          {/* 4 KPI Kartı */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <div className="bg-white border border-emerald-200 rounded-2xl p-5 space-y-1.5">
              <div className="flex items-center justify-between text-emerald-700">
                <span className="text-[11px] font-bold uppercase tracking-wider">Şu An Aktif</span>
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              </div>
              <p className="text-3xl font-extrabold text-slate-900 tabular-nums">
                {data.activeNowCount}
              </p>
              <p className="text-[11px] text-slate-500">Son 90 saniye içinde açık sekme</p>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-1.5">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-[11px] font-bold uppercase tracking-wider">Son 5 Dakika</span>
                <Users className="w-4 h-4 text-[#2E6B6B]" />
              </div>
              <p className="text-3xl font-extrabold text-slate-900 tabular-nums">
                {data.active5mCount}
              </p>
              <p className="text-[11px] text-slate-500">Son 5 dakikada görülen oturumlar</p>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-1.5">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-[11px] font-bold uppercase tracking-wider">Son 30 Dakika</span>
                <Clock className="w-4 h-4 text-indigo-600" />
              </div>
              <p className="text-3xl font-extrabold text-slate-900 tabular-nums">
                {data.active30mCount}
              </p>
              <p className="text-[11px] text-slate-500">Son yarım saatteki toplam aktiflik</p>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-2">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-[11px] font-bold uppercase tracking-wider">Aktif Cihazlar</span>
                <Activity className="w-4 h-4 text-sky-600" />
              </div>
              <div className="flex items-center gap-4 pt-1">
                <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-slate-900 tabular-nums">
                  <Monitor className="w-4 h-4 text-indigo-600" />
                  {data.activeDevices.desktop}
                  <span className="text-[11px] font-semibold text-slate-500">Masaüstü</span>
                </span>
                <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-slate-900 tabular-nums">
                  <Smartphone className="w-4 h-4 text-amber-500" />
                  {data.activeDevices.mobile}
                  <span className="text-[11px] font-semibold text-slate-500">Mobil</span>
                </span>
              </div>
              <p className="text-[11px] text-slate-500">Şu an aktif ziyaretçiler arasında</p>
            </div>
          </div>

          {/* 2 Sütun: Aktif Sayfalar ve Aktif Ülkeler */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-sm font-bold text-slate-900 font-heading">
                  Şu An Görüntülenen Sayfalar
                </h3>
                <span className="text-[10px] font-semibold text-slate-400">
                  Aktif / Son 5 dk
                </span>
              </div>

              {data.activePages.length > 0 ? (
                <div className="divide-y divide-slate-100 max-h-64 overflow-y-auto">
                  {data.activePages.map((pg) => (
                    <div
                      key={pg.path}
                      className="py-2.5 flex items-center justify-between gap-3 text-xs"
                    >
                      <a
                        href={pg.path}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-mono text-[11px] text-slate-800 hover:text-[#2E6B6B] truncate flex items-center gap-1"
                      >
                        <span className="truncate">{pg.path}</span>
                        <ExternalLink className="w-3 h-3 shrink-0 opacity-60" />
                      </a>
                      <div className="flex items-center gap-2 shrink-0 tabular-nums">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold text-[11px]">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                          {pg.activeNow}
                        </span>
                        <span className="text-[11px] text-slate-500 font-semibold">
                          ({pg.active5m} / 5dk)
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500 py-8 text-center">
                  Son 5 dakikada görüntülenen sayfa yok.
                </p>
              )}
            </section>

            <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <Globe className="w-4 h-4 text-emerald-600" />
                  <h3 className="text-sm font-bold text-slate-900 font-heading">Aktif Ülkeler</h3>
                </div>
                <span className="text-[10px] font-semibold text-slate-400">Şu an içeridekiler</span>
              </div>

              {data.activeCountries.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-64 overflow-y-auto">
                  {data.activeCountries.map((c) => (
                    <div
                      key={c.country}
                      className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                    >
                      <span className="font-semibold text-slate-800 truncate">
                        {formatCountryLabel(c.country)}
                      </span>
                      <span className="font-bold text-emerald-700 tabular-nums ml-2 shrink-0">
                        {c.count} kişi
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500 py-8 text-center">
                  Şu anda aktif ziyaretçi yok.
                </p>
              )}
            </section>
          </div>

          {/* Canlı Oturum Akışı */}
          <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900 font-heading">
                  Canlı Oturum Akışı (Son 5 Dakika)
                </h3>
                <p className="text-[11px] text-slate-500">
                  İlk sıradakiler şu an sayfayı açık tutan ziyaretçilerdir; sekme kapanınca anında güncellenir.
                </p>
              </div>
              <span className="text-[11px] font-bold text-slate-600 tabular-nums">
                {data.visitors.length} oturum listeleniyor
              </span>
            </div>

            {data.visitors.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="text-[10px] uppercase text-slate-400 border-b border-slate-100">
                    <tr>
                      <th className="py-2 pr-3 font-bold">Durum</th>
                      <th className="py-2 px-2 font-bold">Şu Anki Sayfa</th>
                      <th className="py-2 px-2 font-bold">Konum / Cihaz</th>
                      <th className="py-2 px-2 font-bold">Kaynak</th>
                      <th className="py-2 px-2 font-bold text-right">Gezilen</th>
                      <th className="py-2 px-2 font-bold text-right">Kalış Süresi</th>
                      <th className="py-2 pl-2 font-bold text-right">Son Sinyal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.visitors.map((v) => (
                      <tr key={v.sessionId} className="hover:bg-slate-50">
                        <td className="py-2.5 pr-3 whitespace-nowrap">
                          {v.isOnline ? (
                            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 font-bold text-[11px]">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                              Aktif
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 font-semibold text-[11px]">
                              Az önce ayrıldı
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 px-2 max-w-[260px]">
                          <a
                            href={v.currentPath}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-mono text-[11px] font-semibold text-slate-800 hover:text-[#2E6B6B] inline-flex items-center gap-1 max-w-full"
                          >
                            <span className="truncate">{v.currentPath}</span>
                            <ExternalLink className="w-3 h-3 shrink-0 opacity-50" />
                          </a>
                          {v.entryPath !== v.currentPath && (
                            <p className="text-[10px] font-mono text-slate-400 truncate">
                              Giriş: {v.entryPath}
                            </p>
                          )}
                        </td>
                        <td className="py-2.5 px-2 whitespace-nowrap">
                          <span className="inline-flex items-center gap-1.5 text-slate-700 font-medium">
                            {v.deviceType === 'mobile' ? (
                              <Smartphone className="w-3.5 h-3.5 text-amber-500" />
                            ) : (
                              <Monitor className="w-3.5 h-3.5 text-indigo-500" />
                            )}
                            <span>
                              {v.country || 'Bilinmiyor'}
                              {v.city ? ` · ${v.city}` : ''}
                            </span>
                          </span>
                        </td>
                        <td className="py-2.5 px-2 whitespace-nowrap">
                          <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold text-[11px]">
                            {v.source}
                          </span>
                        </td>
                        <td className="py-2.5 px-2 text-right font-bold text-slate-800 tabular-nums">
                          {v.pageCount} sayfa
                        </td>
                        <td className="py-2.5 px-2 text-right font-semibold text-indigo-700 tabular-nums whitespace-nowrap">
                          {formatDuration(v.activeSeconds)}
                        </td>
                        <td className="py-2.5 pl-2 text-right text-slate-500 tabular-nums whitespace-nowrap">
                          {formatAgo(v.secondsSinceLastSeen)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-xs text-slate-500 py-8 text-center">
                Şu anda son 5 dakikada aktif ziyaretçi görünmüyor.
              </p>
            )}
          </section>

          {/* Düşük Yük Açıklaması */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex items-start gap-3 text-[11px] text-slate-600">
            <ShieldCheck className="w-4 h-4 text-[#2E6B6B] shrink-0 mt-0.5" />
            <p>
              <strong>Hafif ve Güvenli Takip:</strong> Sinyal (`ping`) yalnızca sekme görünürken her 30 saniyede bir gider ve 15 dakika etkileşim olmazsa durur.{' '}
              <code className="font-mono bg-white px-1 rounded">active_sessions</code> tablosu her oturum için tek satır günceller ve 24 saati geçen eski kayıtları otomatik temizler; SEO, sayfa hızı ve veritabanı boyutuna yük bindirmez.
            </p>
          </div>
        </>
      ) : null}
    </div>
  );
}
