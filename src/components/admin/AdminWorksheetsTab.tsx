'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { subjects } from '@/data/subjects';
import type { Worksheet } from '@/types/worksheet';
import {
  Search,
  Edit3,
  Trash2,
  ExternalLink,
  Download,
  Eye,
  Plus,
  Layers,
  CheckCircle2,
  AlertCircle,
  Rss,
  Copy,
  Check,
  Send,
  XCircle,
  Clock,
  Calendar,
} from 'lucide-react';

interface AdminWorksheetsTabProps {
  worksheets: Worksheet[];
  onCreateNew: () => void;
  onEdit: (ws: Worksheet) => void;
  onDeleted: (slug: string, message: string) => void;
  onUpdated?: (message: string) => void;
}

function getSeoCompleteness(ws: Worksheet): { score: number; label: string } {
  let pts = 0;
  if (ws.title.length >= 25 && ws.title.length <= 75) pts += 20;
  if (ws.description.length >= 90) pts += 20;
  if (ws.vocabulary && ws.vocabulary.length >= 3) pts += 20;
  if (ws.teacherNote?.learningGoal && ws.teacherNote?.teachingTip) pts += 20;
  if (ws.faqs && ws.faqs.length >= 2) pts += 20;
  return { score: pts, label: `${pts}%` };
}

const SUBJECT_TR: Record<string, string> = {
  alphabet: 'Alfabe (Alphabet)',
  phonics: 'Fonik / Ses Bilgisi (Phonics)',
  'numbers-counting': 'Sayılar ve Sayma (Numbers & Counting)',
  'shapes-colors': 'Şekiller ve Renkler (Shapes & Colors)',
  vocabulary: 'Kelime Bilgisi (Vocabulary)',
  'thinking-skills': 'Düşünme Becerileri (Thinking Skills)',
};

export function AdminWorksheetsTab({
  worksheets,
  onCreateNew,
  onEdit,
  onDeleted,
  onUpdated,
}: AdminWorksheetsTabProps) {
  const [query, setQuery] = useState('');
  const [statusTab, setStatusTab] = useState<'all' | 'published' | 'scheduled'>('all');
  const [subjectFilter, setSubjectFilter] = useState('');
  const [pinterestFilter, setPinterestFilter] = useState<'all' | 'rss' | 'none'>('all');
  const [sortBy, setSortBy] = useState<'default' | 'downloads' | 'views'>('default');
  const [deletingSlug, setDeletingSlug] = useState<string | null>(null);
  const [togglingSlug, setTogglingSlug] = useState<string | null>(null);
  const [editingScheduleSlug, setEditingScheduleSlug] = useState<string | null>(null);
  const [editingPublishAtValue, setEditingPublishAtValue] = useState<string>('');
  const [savingScheduleSlug, setSavingScheduleSlug] = useState<string | null>(null);
  const [copiedRss, setCopiedRss] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const scheduledWorksheets = useMemo(
    () =>
      worksheets
        .filter((w) => w.publishStatus === 'scheduled' || (!w.publishedAt && Boolean(w.publishAt)))
        .sort((a, b) => {
          const ta = a.publishAt ? new Date(a.publishAt).getTime() : 0;
          const tb = b.publishAt ? new Date(b.publishAt).getTime() : 0;
          return ta - tb;
        }),
    [worksheets]
  );
  const publishedCount = worksheets.length - scheduledWorksheets.length;

  const formatIstanbulDate = (iso?: string | null) => {
    if (!iso) return '—';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleString('tr-TR', {
      timeZone: 'Europe/Istanbul',
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  };

  const toIstanbulLocalInput = (iso?: string | null) => {
    const d = iso ? new Date(iso) : new Date(Date.now() + 3600_000);
    if (Number.isNaN(d.getTime())) return '';
    const parts = new Intl.DateTimeFormat('sv-SE', {
      timeZone: 'Europe/Istanbul',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }).formatToParts(d);
    const get = (t: string) => parts.find((p) => p.type === t)?.value || '00';
    return `${get('year')}-${get('month')}-${get('day')}T${get('hour')}:${get('minute')}`;
  };

  const handleUpdatePublishAt = async (slug: string, publishAtIso: string, label: string) => {
    setSavingScheduleSlug(slug);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/admin/worksheets/${encodeURIComponent(slug)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ publishAt: publishAtIso }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setErrorMsg(data?.error || 'Yayın zamanı güncellenemedi.');
      } else {
        setEditingScheduleSlug(null);
        onUpdated?.(label);
      }
    } catch {
      setErrorMsg('Yayın zamanı güncellenirken ağ hatası oluştu.');
    } finally {
      setSavingScheduleSlug(null);
    }
  };

  const rssUrl = 'https://kinderesl.com/rss.xml';
  const rssCount = useMemo(
    () => worksheets.filter((w) => w.pinterest?.autoPublish !== false).length,
    [worksheets]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = worksheets.filter((w) => {
      const isSched = w.publishStatus === 'scheduled' || (!w.publishedAt && Boolean(w.publishAt));
      if (statusTab === 'scheduled' && !isSched) return false;
      if (statusTab === 'published' && isSched) return false;
      if (subjectFilter && w.subject !== subjectFilter) return false;
      const inRss = w.pinterest?.autoPublish !== false;
      if (pinterestFilter === 'rss' && !inRss) return false;
      if (pinterestFilter === 'none' && inRss) return false;
      if (q) {
        return (
          w.title.toLowerCase().includes(q) ||
          w.slug.toLowerCase().includes(q) ||
          w.keywords.some((k) => k.toLowerCase().includes(q))
        );
      }
      return true;
    });
    if (sortBy === 'downloads') {
      return [...list].sort(
        (a, b) => (b.downloadCount ?? 0) - (a.downloadCount ?? 0) || (b.viewCount ?? 0) - (a.viewCount ?? 0)
      );
    }
    if (sortBy === 'views') {
      return [...list].sort(
        (a, b) => (b.viewCount ?? 0) - (a.viewCount ?? 0) || (b.downloadCount ?? 0) - (a.downloadCount ?? 0)
      );
    }
    return list;
  }, [worksheets, query, subjectFilter, pinterestFilter, sortBy]);

  const handleCopyRss = async () => {
    try {
      await navigator.clipboard.writeText(rssUrl);
      setCopiedRss(true);
      setTimeout(() => setCopiedRss(false), 2500);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleTogglePinterest = async (ws: Worksheet) => {
    const currentlyInRss = ws.pinterest?.autoPublish !== false;
    const nextState = !currentlyInRss;
    setTogglingSlug(ws.slug);
    setErrorMsg(null);

    try {
      const res = await fetch(`/api/admin/worksheets/${encodeURIComponent(ws.slug)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pinterestAutoPublish: nextState }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Pinterest RSS durumu güncellenemedi.');
      } else {
        const msg = nextState
          ? `"${ws.title}" Pinterest RSS beslemesine eklendi.`
          : `"${ws.title}" Pinterest RSS beslemesinden çıkarıldı.`;
        onUpdated?.(msg);
      }
    } catch {
      setErrorMsg('Pinterest RSS durumu güncellenirken ağ hatası oluştu.');
    } finally {
      setTogglingSlug(null);
    }
  };

  const handleDelete = async (ws: Worksheet) => {
    const confirmed = window.confirm(
      `"${ws.title}" çalışma kağıdı silinsin mi?\n\nBu işlem kaydı veritabanından ve PDF/önizleme dosyalarını depolamadan kalıcı olarak kaldırır.`
    );
    if (!confirmed) return;

    setDeletingSlug(ws.slug);
    setErrorMsg(null);

    try {
      const res = await fetch(`/api/admin/worksheets/${encodeURIComponent(ws.slug)}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Silme işlemi başarısız oldu.');
      } else {
        const msg =
          data.commit?.mode === 'neon'
            ? "Çalışma kağıdı Neon Postgres'ten silindi ve site canlı olarak güncellendi."
            : data.commit?.mode === 'github'
            ? `GitHub'dan silindi ve commit'lendi (${data.commit.commitSha?.slice(0, 7)}) — Vercel yeniden derleme başlatıldı.`
            : 'Çalışma kağıdı yerel depodan silindi.';
        onDeleted(ws.slug, msg);
      }
    } catch {
      setErrorMsg('Çalışma kağıdı silinirken ağ hatası oluştu.');
    } finally {
      setDeletingSlug(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 font-heading">
            Çalışma Kağıdı Kütüphanesi ({worksheets.length})
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            SEO durumunu inceleyin, görüntülenme ve indirmeleri takip edin, Pin indirin veya içerikleri düzenleyin.
          </p>
        </div>
        <button
          type="button"
          onClick={onCreateNew}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#2E6B6B] hover:bg-[#235353] text-white text-xs font-bold shadow-xs transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Yeni PDF Ekle</span>
        </button>
      </div>

      {/* Pinterest Otomatik RSS Beslemesi Bilgi Çubuğu */}
      <div className="bg-[#FFF5F5] border border-red-200/80 rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-red-700">
              <Rss className="w-4 h-4" />
              <span>Pinterest Otomatik RSS Beslemesi</span>
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-white border border-red-200 text-[11px] font-bold text-red-700">
              {rssCount} / {worksheets.length} çalışma kağıdı RSS&apos;te
            </span>
          </div>
          <p className="text-[11px] text-slate-600">
            Pinterest Business → Ayarlar → Toplu Pin Oluştur (RSS Feed) alanına ekleyin:{' '}
            <code className="font-mono bg-white px-1.5 py-0.5 rounded border border-red-100 text-slate-800">
              {rssUrl}
            </code>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopyRss}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-red-50 border border-red-200 text-xs font-bold text-red-700 transition-colors"
          >
            {copiedRss ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedRss ? 'Kopyalandı!' : 'RSS Linkini Kopyala'}</span>
          </button>
          <Link
            href="/rss.xml"
            target="_blank"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition-colors"
          >
            <span>RSS&apos;i Aç</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {errorMsg && (
        <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Yayın Durumu Sekmeleri */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { id: 'all' as const, label: `Tümü (${worksheets.length})` },
          { id: 'published' as const, label: `Yayında (${publishedCount})` },
          { id: 'scheduled' as const, label: `Zamanlanmış (${scheduledWorksheets.length})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setStatusTab(t.id)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors ${
              statusTab === t.id
                ? 'bg-[#2E6B6B] text-white border-[#2E6B6B]'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {t.id === 'scheduled' && <Clock className="w-3.5 h-3.5" />}
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {/* Zamanlanmış Çalışma Kağıtları Özel Görünümü */}
      {statusTab === 'scheduled' ? (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
          {scheduledWorksheets.length === 0 ? (
            <div className="p-10 text-center space-y-2">
              <Clock className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-sm font-bold text-slate-700">Zamanlanmış çalışma kağıdı yok</p>
              <p className="text-xs text-slate-400">
                API üzerinden gelecek tarihli <code className="font-mono">publishAt</code> ile yüklenenler burada listelenir.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {scheduledWorksheets.map((ws) => {
                const isEditing = editingScheduleSlug === ws.slug;
                const isSaving = savingScheduleSlug === ws.slug;
                return (
                  <div
                    key={ws.slug}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={ws.previewImages?.[0] || '/images/og-default.jpg'}
                        alt={ws.title}
                        className="w-12 h-16 object-cover rounded-lg border border-slate-200 bg-slate-100 shrink-0"
                      />
                      <div className="min-w-0 space-y-1">
                        <p className="text-sm font-extrabold text-slate-900 truncate">{ws.title}</p>
                        <p className="text-[11px] text-slate-400 font-mono truncate">{ws.slug}</p>
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-bold">
                          <Calendar className="w-3 h-3" />
                          <span>Yayın: {formatIstanbulDate(ws.publishAt)} (TSİ)</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {isEditing ? (
                        <div className="flex flex-wrap items-center gap-2">
                          <input
                            type="datetime-local"
                            value={editingPublishAtValue}
                            onChange={(e) => setEditingPublishAtValue(e.target.value)}
                            className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs text-slate-800"
                          />
                          <button
                            type="button"
                            disabled={isSaving || !editingPublishAtValue}
                            onClick={() => {
                              // Parse as Europe/Istanbul (+03:00)
                              const iso = new Date(`${editingPublishAtValue}:00+03:00`).toISOString();
                              void handleUpdatePublishAt(
                                ws.slug,
                                iso,
                                `"${ws.title}" yayın zamanı güncellendi.`
                              );
                            }}
                            className="px-3 py-1.5 rounded-lg bg-[#2E6B6B] text-white text-xs font-bold disabled:opacity-50"
                          >
                            Kaydet
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingScheduleSlug(null)}
                            className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600"
                          >
                            İptal
                          </button>
                        </div>
                      ) : (
                        <>
                          <button
                            type="button"
                            disabled={isSaving}
                            onClick={() => {
                              setEditingScheduleSlug(ws.slug);
                              setEditingPublishAtValue(toIstanbulLocalInput(ws.publishAt));
                            }}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Tarihi Düzenle</span>
                          </button>
                          <button
                            type="button"
                            disabled={isSaving}
                            onClick={() =>
                              void handleUpdatePublishAt(
                                ws.slug,
                                new Date().toISOString(),
                                `"${ws.title}" şimdi yayınlandı!`
                              )
                            }
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold disabled:opacity-50"
                          >
                            <Send className="w-3.5 h-3.5" />
                            <span>Şimdi Yayınla</span>
                          </button>
                          <button
                            type="button"
                            disabled={deletingSlug === ws.slug}
                            onClick={() => handleDelete(ws)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                            title="Sil"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <>

      {/* Arama, Konu ve Pinterest Filtresi */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Başlık, slug veya anahtar kelime ile ara..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-slate-50 border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-[#2E6B6B]"
          />
        </div>
        <select
          value={subjectFilter}
          onChange={(e) => setSubjectFilter(e.target.value)}
          className="px-3 py-2 text-xs font-semibold rounded-xl bg-slate-50 border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-[#2E6B6B]"
        >
          <option value="">Tüm Konular</option>
          {subjects.map((sub) => (
            <option key={sub.slug} value={sub.slug}>
              {SUBJECT_TR[sub.slug] || sub.shortTitle}
            </option>
          ))}
        </select>
        <select
          value={pinterestFilter}
          onChange={(e) =>
            setPinterestFilter(e.target.value as 'all' | 'rss' | 'none')
          }
          className="px-3 py-2 text-xs font-semibold rounded-xl bg-slate-50 border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-[#2E6B6B]"
        >
          <option value="all">Tüm Pinterest Durumları</option>
          <option value="rss">RSS&apos;te (Gönderildi)</option>
          <option value="none">Gönderilmedi</option>
        </select>
        <select
          value={sortBy}
          onChange={(e) =>
            setSortBy(e.target.value as 'default' | 'downloads' | 'views')
          }
          aria-label="Çalışma kağıtlarını sırala"
          className="px-3 py-2 text-xs font-semibold rounded-xl bg-slate-50 border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-[#2E6B6B]"
        >
          <option value="default">Varsayılan Sıra</option>
          <option value="downloads">En Çok İndirilen</option>
          <option value="views">En Çok Görüntülenen</option>
        </select>
      </div>

      {/* Tablo / Kartlar */}
      <div className="space-y-3">
        {filtered.map((ws) => {
          const seo = getSeoCompleteness(ws);
          const inRss = ws.pinterest?.autoPublish !== false;
          return (
            <div
              key={ws.slug}
              className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 hover:border-slate-300 transition-colors"
            >
              <div className="flex items-start gap-4 min-w-0 flex-1">
                <img
                  src={ws.previewImages[0]}
                  alt={ws.title}
                  className="w-16 h-20 object-contain rounded-lg border border-slate-200 bg-slate-50 shrink-0 p-1"
                />
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#F0F7F7] text-[#2E6B6B] border border-[#d0e3e3]">
                      {SUBJECT_TR[ws.subject] || ws.subjectName}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 font-medium">
                      <Layers className="w-3 h-3" /> {ws.pages} s. · {ws.pdfFileSize}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        seo.score >= 80
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      <CheckCircle2 className="w-3 h-3" />
                      SEO {seo.label}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        inRss
                          ? 'bg-red-50 text-red-700 border border-red-200/80'
                          : 'bg-slate-100 text-slate-500 border border-slate-200'
                      }`}
                    >
                      <Rss className="w-3 h-3" />
                      {inRss ? "Pinterest RSS'te ✓" : "Pinterest'e Gönderilmedi"}
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-slate-900 truncate">{ws.title}</h3>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-slate-400">
                    <span className="font-mono truncate">/worksheets/{ws.slug}</span>
                    <span className="inline-flex items-center gap-1 text-slate-500 shrink-0">
                      <Calendar className="w-3 h-3 text-slate-400" />
                      <span>Yüklendi: {formatIstanbulDate(ws.createdAt || ws.datePublished)}</span>
                    </span>
                  </div>
                </div>
              </div>

              {/* Hizalı Görüntülenme & İndirme Sayaçları */}
              <div className="flex items-center gap-2 shrink-0">
                <div className="w-24 rounded-xl bg-indigo-50/70 border border-indigo-200/70 px-2.5 py-2 text-center">
                  <div className="flex items-center justify-center gap-1 text-indigo-700 font-extrabold text-sm leading-tight">
                    <Eye className="w-3.5 h-3.5 shrink-0" />
                    <span>{ws.viewCount ?? 0}</span>
                  </div>
                  <div className="text-[10px] font-semibold text-indigo-700/80 mt-0.5">
                    Görüntülenme
                  </div>
                </div>
                <div className="w-24 rounded-xl bg-sky-50/70 border border-sky-200/70 px-2.5 py-2 text-center">
                  <div className="flex items-center justify-center gap-1 text-sky-700 font-extrabold text-sm leading-tight">
                    <Download className="w-3.5 h-3.5 shrink-0" />
                    <span>{ws.downloadCount ?? 0}</span>
                  </div>
                  <div className="text-[10px] font-semibold text-sky-700/80 mt-0.5">
                    İndirme
                  </div>
                </div>
              </div>

              {/* İşlem Butonları */}
              <div className="flex flex-wrap items-center gap-2 shrink-0 w-full md:w-auto justify-end">
                <button
                  type="button"
                  onClick={() => handleTogglePinterest(ws)}
                  disabled={togglingSlug === ws.slug}
                  className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors disabled:opacity-50 ${
                    inRss
                      ? 'bg-white hover:bg-slate-50 text-slate-600 border-slate-200'
                      : 'bg-red-600 hover:bg-red-700 text-white border-red-600'
                  }`}
                >
                  {inRss ? (
                    <>
                      <XCircle className="w-3.5 h-3.5" />
                      <span>{togglingSlug === ws.slug ? 'İşleniyor...' : "RSS'ten Çıkar"}</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span>{togglingSlug === ws.slug ? 'Gönderiliyor...' : "Pinterest'e Gönder"}</span>
                    </>
                  )}
                </button>

                <Link
                  href={`/worksheets/${ws.slug}`}
                  target="_blank"
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Görüntüle</span>
                </Link>

                {ws.pinterestPinImage && (
                  <a
                    href={ws.pinterestPinImage}
                    download={`${ws.slug}-pinterest-pin.jpg`}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold border border-red-200/70"
                    title="Dikey Pinterest Pin görselini indir"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Pin JPG</span>
                  </a>
                )}

                <button
                  type="button"
                  onClick={() => onEdit(ws)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#F0F7F7] hover:bg-[#dceeee] text-[#2E6B6B] text-xs font-bold border border-[#d0e3e3]"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Düzenle</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleDelete(ws)}
                  disabled={deletingSlug === ws.slug}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold border border-rose-200 disabled:opacity-50"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{deletingSlug === ws.slug ? 'Siliniyor...' : 'Sil'}</span>
                </button>
              </div>
            </div>
          );
        })}

        {filtered.length === 0 && (
          <div className="py-12 text-center bg-white border border-slate-200 rounded-2xl text-xs text-slate-500">
            Aramanızla veya filtrenizle eşleşen çalışma kağıdı bulunamadı.
          </div>
        )}
      </div>
        </>
      )}
    </div>
  );
}
