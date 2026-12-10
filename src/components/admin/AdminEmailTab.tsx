'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Calendar,
  CheckCircle2,
  ExternalLink,
  Loader2,
  Mail,
  Send,
  Sparkles,
  Upload,
  Users,
} from 'lucide-react';
import type { SundayPackRecord } from '@/lib/db';

interface SubscriberRow {
  email: string;
  role: string;
  source: string;
  createdAt: string;
}

interface CampaignRow {
  id: number;
  mode: string;
  subject: string;
  recipientCount: number;
  sentCount: number;
  failedCount: number;
  packSlug: string | null;
  createdAt: string;
}

export function AdminEmailTab({
  onToast,
}: {
  onToast: (type: 'ok' | 'err', text: string) => void;
}) {
  const [subTab, setSubTab] = useState<'compose' | 'sunday-packs'>('compose');
  const [loading, setLoading] = useState(true);
  const [subscribers, setSubscribers] = useState<SubscriberRow[]>([]);
  const [campaigns, setCampaigns] = useState<CampaignRow[]>([]);
  const [packs, setPacks] = useState<SundayPackRecord[]>([]);

  // Compose state
  const [sendMode, setSendMode] = useState<'single' | 'broadcast'>('single');
  const [toEmail, setToEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [heading, setHeading] = useState('');
  const [badgeText, setBadgeText] = useState('KinderESL Weekly');
  const [body, setBody] = useState('');
  const [ctaLabel, setCtaLabel] = useState('Download Free PDF');
  const [ctaUrl, setCtaUrl] = useState('');
  const [sending, setSending] = useState(false);

  // Sunday Pack state
  const [packSlug, setPackSlug] = useState('');
  const [packTitle, setPackTitle] = useState('');
  const [packSubtitle, setPackSubtitle] = useState('');
  const [packTheme, setPackTheme] = useState('');
  const [packDesc, setPackDesc] = useState('');
  const [packPages, setPackPages] = useState(5);
  const [packAges, setPackAges] = useState('Ages 3–6');
  const [packPdfUrl, setPackPdfUrl] = useState('');
  const [packCoverUrl, setPackCoverUrl] = useState('');
  const [packPublishAt, setPackPublishAt] = useState('');
  const [packSendAt, setPackSendAt] = useState('');
  const [packStatus, setPackStatus] = useState<'scheduled' | 'published' | 'draft'>('scheduled');
  const [editingSendAt, setEditingSendAt] = useState<Record<string, string>>({});
  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [savingPack, setSavingPack] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [mailRes, packsRes] = await Promise.all([
        fetch('/api/admin/email/send', { cache: 'no-store' }),
        fetch('/api/admin/sunday-packs', { cache: 'no-store' }),
      ]);
      if (mailRes.ok) {
        const mailData = (await mailRes.json()) as {
          subscribers?: SubscriberRow[];
          campaigns?: CampaignRow[];
        };
        setSubscribers(mailData.subscribers || []);
        setCampaigns(mailData.campaigns || []);
      }
      if (packsRes.ok) {
        const packsData = (await packsRes.json()) as { packs?: SundayPackRecord[] };
        setPacks(packsData.packs || []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  async function handleSendEmail(e: React.FormEvent) {
    e.preventDefault();
    if (sending) return;
    if (sendMode === 'broadcast') {
      const confirmed = window.confirm(
        `${subscribers.length} aktif bülten abonesine toplu mail gönderilecek. Onaylıyor musun?`
      );
      if (!confirmed) return;
    }

    setSending(true);
    try {
      const res = await fetch('/api/admin/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: sendMode,
          to: sendMode === 'single' ? toEmail : undefined,
          subject,
          heading: heading || subject,
          badgeText,
          body,
          ctaLabel: ctaUrl ? ctaLabel : undefined,
          ctaUrl: ctaUrl || undefined,
        }),
      });
      const json = (await res.json()) as { error?: string; sent?: number; failed?: number };
      if (!res.ok) {
        onToast('err', json.error || 'Mail gönderilemedi.');
        return;
      }
      onToast(
        'ok',
        sendMode === 'single'
          ? `Mail gönderildi (${toEmail}).`
          : `Toplu mail tamamlandı: ${json.sent ?? 0} gönderildi, ${json.failed ?? 0} hata.`
      );
      await loadAll();
    } catch {
      onToast('err', 'Mail gönderimi sırasında ağ hatası oluştu.');
    } finally {
      setSending(false);
    }
  }

  async function handleUploadFile(file: File, kind: 'pdf' | 'cover') {
    const slug = (packSlug || packTitle || 'sunday-pack')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-+|-+$/g, '');
    if (!packSlug) setPackSlug(slug);

    setUploadingPdf(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('slug', slug);
      fd.append('kind', kind);
      const res = await fetch('/api/admin/sunday-packs/upload', {
        method: 'POST',
        body: fd,
      });
      const json = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !json.url) {
        onToast('err', json.error || 'CDN yüklemesi başarısız.');
        return;
      }
      if (kind === 'pdf') setPackPdfUrl(json.url);
      else setPackCoverUrl(json.url);
      onToast('ok', `CDN'e yüklendi: ${json.url}`);
    } catch {
      onToast('err', 'CDN yüklemesi sırasında hata oluştu.');
    } finally {
      setUploadingPdf(false);
    }
  }

  async function handleSaveSundayPack(e: React.FormEvent) {
    e.preventDefault();
    if (savingPack) return;
    setSavingPack(true);
    try {
      const res = await fetch('/api/admin/sunday-packs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug: packSlug,
          title: packTitle,
          subtitle: packSubtitle || null,
          description: packDesc,
          theme: packTheme || null,
          pdfUrl: packPdfUrl,
          coverImageUrl: packCoverUrl || null,
          pages: packPages,
          ages: packAges,
          publishAt: packPublishAt ? new Date(packPublishAt).toISOString() : null,
          sendAt: packSendAt ? new Date(packSendAt).toISOString() : null,
          status: packStatus,
        }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        onToast('err', json.error || 'Sunday Pack kaydedilemedi.');
        return;
      }
      onToast('ok', 'Sunday Pack kaydedildi!');
      await loadAll();
    } catch {
      onToast('err', 'Sunday Pack kaydedilirken hata oluştu.');
    } finally {
      setSavingPack(false);
    }
  }

  async function handleSendPack(slug: string, testTo?: string) {
    if (!testTo) {
      const confirmed = window.confirm(
        `"${slug}" paketini ${subscribers.length} bülten abonesine göndermek istediğine emin misin?`
      );
      if (!confirmed) return;
    }
    setSending(true);
    try {
      const res = await fetch('/api/admin/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'sunday_pack',
          packSlug: slug,
          ...(testTo ? { to: testTo } : {}),
        }),
      });
      const json = (await res.json()) as { error?: string; sent?: number; failed?: number };
      if (!res.ok) {
        onToast('err', json.error || 'Paket maili gönderilemedi.');
        return;
      }
      onToast(
        'ok',
        testTo
          ? `Test maili gönderildi (${testTo}).`
          : `Sunday Pack ${json.sent ?? 0} aboneye gönderildi!`
      );
      await loadAll();
    } finally {
      setSending(false);
    }
  }

  async function handlePublishPackNow(pack: SundayPackRecord) {
    const res = await fetch('/api/admin/sunday-packs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        slug: pack.slug,
        title: pack.title,
        subtitle: pack.subtitle,
        description: pack.description,
        theme: pack.theme,
        pdfUrl: pack.pdfUrl,
        coverImageUrl: pack.coverImageUrl,
        pages: pack.pages,
        ages: pack.ages,
        publishAt: new Date().toISOString(),
        status: 'published',
      }),
    });
    if (res.ok) {
      onToast('ok', `${pack.title} sitede yayınlandı (/sunday-packs)!`);
      await loadAll();
    }
  }

  async function handleSaveSendAt(slug: string) {
    const val = editingSendAt[slug];
    if (!val) return;
    const res = await fetch('/api/admin/sunday-packs', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ slug, sendAt: new Date(val).toISOString() }),
    });
    if (res.ok) {
      onToast('ok', `Otomatik mail gönderim saati güncellendi (${slug}).`);
      await loadAll();
    } else {
      onToast('err', 'send_at güncellenemedi.');
    }
  }

  return (
    <div className="space-y-6">
      {/* Header & Sub-Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200 rounded-2xl p-5">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900 font-heading flex items-center gap-2">
            <Mail className="w-5 h-5 text-[#2E6B6B]" />
            <span>Mail Stüdyosu &amp; Sunday Pack Otomasyonu</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Tekil mail, bülten abonelerine toplu gönderim ve Pazar/Pazartesi Sunday Pack yayın akışı
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSubTab('compose')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors ${
              subTab === 'compose'
                ? 'bg-[#2E6B6B] text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Mail Gönder ({subscribers.length} Abone)
          </button>
          <button
            type="button"
            onClick={() => setSubTab('sunday-packs')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors ${
              subTab === 'sunday-packs'
                ? 'bg-[#2E6B6B] text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Sunday Packs ({packs.length})
          </button>
          <Link
            href="/sunday-packs"
            target="_blank"
            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            <span>Site Sayfası</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center text-sm text-slate-500 flex items-center justify-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin text-[#2E6B6B]" />
          <span>Yükleniyor...</span>
        </div>
      ) : subTab === 'compose' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Compose Form */}
          <form
            onSubmit={handleSendEmail}
            className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
          >
            <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 pb-4">
              <button
                type="button"
                onClick={() => setSendMode('single')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border ${
                  sendMode === 'single'
                    ? 'bg-[#F0F7F7] border-[#2E6B6B] text-[#2E6B6B]'
                    : 'bg-white border-slate-200 text-slate-600'
                }`}
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Tekil Adrese Gönder</span>
              </button>
              <button
                type="button"
                onClick={() => setSendMode('broadcast')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border ${
                  sendMode === 'broadcast'
                    ? 'bg-emerald-50 border-emerald-600 text-emerald-800'
                    : 'bg-white border-slate-200 text-slate-600'
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                <span>Tüm Bülten Abonelerine Gönder ({subscribers.length})</span>
              </button>
            </div>

            {sendMode === 'single' && (
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Alıcı E-posta Adresi
                </label>
                <input
                  type="email"
                  required
                  value={toEmail}
                  onChange={(e) => setToEmail(e.target.value)}
                  placeholder="ornek@gmail.com"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2E6B6B]"
                />
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Mail Konusu (Subject)
                </label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Sunday Pack: Winter Counting PDF!"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2E6B6B]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Üst Rozet (Badge)
                </label>
                <input
                  type="text"
                  value={badgeText}
                  onChange={(e) => setBadgeText(e.target.value)}
                  placeholder="Weekly Sunday Pack"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2E6B6B]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Mail Başlığı (Kart Başlığı)
              </label>
              <input
                type="text"
                value={heading}
                onChange={(e) => setHeading(e.target.value)}
                placeholder="Boş bırakırsan Subject kullanılır"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2E6B6B]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Mesaj İçeriği
              </label>
              <textarea
                required
                rows={6}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Öğretmenlere veya alıcıya gidecek mesajı buraya yaz..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2E6B6B]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Buton Metni (Opsiyonel)
                </label>
                <input
                  type="text"
                  value={ctaLabel}
                  onChange={(e) => setCtaLabel(e.target.value)}
                  placeholder="Download Free PDF"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2E6B6B]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Buton Linki (CDN PDF veya Sayfa URL)
                </label>
                <input
                  type="url"
                  value={ctaUrl}
                  onChange={(e) => setCtaUrl(e.target.value)}
                  placeholder="https://cdn.kinderesl.com/sunday-packs/..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2E6B6B]"
                />
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end">
              <button
                type="submit"
                disabled={sending}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2E6B6B] hover:bg-[#225151] text-white text-xs font-extrabold shadow-xs disabled:opacity-60"
              >
                {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                <span>
                  {sendMode === 'single'
                    ? 'Tekil Mail Gönder'
                    : `${subscribers.length} Aboneye Gönder`}
                </span>
              </button>
            </div>
          </form>

          {/* Right Column: Subscribers & History */}
          <div className="space-y-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
              <h3 className="text-sm font-bold text-slate-900 flex items-center justify-between">
                <span>Aktif Aboneler</span>
                <span className="px-2 py-0.5 rounded-full bg-teal-50 text-teal-800 text-xs font-extrabold">
                  {subscribers.length}
                </span>
              </h3>
              <div className="max-h-56 overflow-y-auto divide-y divide-slate-100 text-xs">
                {subscribers.length > 0 ? (
                  subscribers.map((s) => (
                    <div key={s.email} className="py-2 flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] text-slate-800 truncate">{s.email}</span>
                      <span className="text-[10px] text-slate-400 shrink-0">{s.source}</span>
                    </div>
                  ))
                ) : (
                  <p className="text-slate-500 py-4 text-center">Henüz abone yok.</p>
                )}
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
              <h3 className="text-sm font-bold text-slate-900">Son Gönderimler</h3>
              <div className="max-h-60 overflow-y-auto divide-y divide-slate-100 text-xs">
                {campaigns.length > 0 ? (
                  campaigns.map((c) => (
                    <div key={c.id} className="py-2 space-y-0.5">
                      <p className="font-bold text-slate-800 truncate">{c.subject}</p>
                      <p className="text-[11px] text-slate-500">
                        {c.mode} · {c.sentCount}/{c.recipientCount} gönderildi
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="text-slate-500 py-4 text-center">Henüz gönderim kaydı yok.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Create / Edit Sunday Pack */}
          <form
            onSubmit={handleSaveSundayPack}
            className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-5 space-y-3"
          >
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#F2B544]" />
              <span>Yeni Sunday Pack Oluştur</span>
            </h3>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Slug</label>
                <input
                  type="text"
                  required
                  value={packSlug}
                  onChange={(e) => setPackSlug(e.target.value)}
                  placeholder="sunday-pack-dec-13"
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Tema</label>
                <input
                  type="text"
                  value={packTheme}
                  onChange={(e) => setPackTheme(e.target.value)}
                  placeholder="Winter & Christmas"
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">Başlık</label>
              <input
                type="text"
                required
                value={packTitle}
                onChange={(e) => setPackTitle(e.target.value)}
                placeholder="Winter & Christmas Mini Pack"
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">Açıklama</label>
              <textarea
                required
                rows={3}
                value={packDesc}
                onChange={(e) => setPackDesc(e.target.value)}
                placeholder="5 printable pages covering winter counting, tracing, and vocabulary."
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Sayfa</label>
                <input
                  type="number"
                  min={1}
                  value={packPages}
                  onChange={(e) => setPackPages(Number(e.target.value) || 1)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Yaş Grubu</label>
                <input
                  type="text"
                  value={packAges}
                  onChange={(e) => setPackAges(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                CDN PDF URL (veya Dosya Yükle)
              </label>
              <div className="flex gap-2">
                <input
                  type="url"
                  required
                  value={packPdfUrl}
                  onChange={(e) => setPackPdfUrl(e.target.value)}
                  placeholder="https://cdn.kinderesl.com/sunday-packs/..."
                  className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
                />
                <label className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer shrink-0">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploadingPdf ? '...' : 'PDF'}</span>
                  <input
                    type="file"
                    accept="application/pdf"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) void handleUploadFile(f, 'pdf');
                    }}
                  />
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Mail Gönderim (send_at)
                </label>
                <input
                  type="datetime-local"
                  value={packSendAt}
                  onChange={(e) => setPackSendAt(e.target.value)}
                  className="w-full px-2 py-1.5 rounded-lg border border-slate-200 text-[11px]"
                />
                <span className="text-[10px] text-slate-400">Boşsa Pazar 13:00 UTC</span>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Site Yayını (publish_at)
                </label>
                <input
                  type="datetime-local"
                  value={packPublishAt}
                  onChange={(e) => setPackPublishAt(e.target.value)}
                  className="w-full px-2 py-1.5 rounded-lg border border-slate-200 text-[11px]"
                />
                <span className="text-[10px] text-slate-400">Boşsa Pzt 14:00 UTC</span>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Durum</label>
                <select
                  value={packStatus}
                  onChange={(e) => setPackStatus(e.target.value as 'scheduled' | 'published' | 'draft')}
                  className="w-full px-2 py-1.5 rounded-lg border border-slate-200 text-xs"
                >
                  <option value="scheduled">Pazartesi Planlı</option>
                  <option value="published">Hemen Yayında</option>
                  <option value="draft">Taslak</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={savingPack}
              className="w-full py-2.5 rounded-xl bg-[#2E6B6B] hover:bg-[#225151] text-white text-xs font-extrabold disabled:opacity-60"
            >
              {savingPack ? 'Kaydediliyor...' : 'Sunday Pack Kaydet'}
            </button>
          </form>

          {/* List of Sunday Packs */}
          <div className="lg:col-span-3 bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-900">
              Kayıtlı Sunday Pack’ler ({packs.length})
            </h3>
            {packs.length > 0 ? (
              <div className="space-y-3">
                {packs.map((pack) => (
                  <div
                    key={pack.slug}
                    className="border border-slate-200 rounded-xl p-4 space-y-2.5 bg-slate-50/50"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="text-sm font-extrabold text-slate-900">{pack.title}</h4>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              pack.isLiveOnSite
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-amber-50 text-amber-800 border border-amber-200'
                            }`}
                          >
                            {pack.isLiveOnSite ? 'Sitede Yayında' : pack.status}
                          </span>
                        </div>
                        <p className="text-[11px] font-mono text-slate-500 mt-0.5">{pack.slug}</p>
                      </div>
                      <a
                        href={pack.pdfUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#2E6B6B] hover:underline"
                      >
                        <span>CDN PDF</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>

                    <p className="text-xs text-slate-600">{pack.description}</p>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/70 text-[11px] text-slate-500">
                      <div className="space-y-1">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          Site Yayını: {new Date(pack.publishAt).toLocaleString('tr-TR')} · Gönderim: {pack.emailSentCount}
                        </span>
                        <div className="flex flex-wrap items-center gap-2 text-[11px]">
                          <span>
                            Planlı Mail (send_at):{' '}
                            <strong>{pack.sendAt ? new Date(pack.sendAt).toLocaleString('tr-TR') : '—'}</strong>
                          </span>
                          <span>·</span>
                          <span>
                            Gönderildi (sent_at):{' '}
                            <strong className={pack.sentAt ? 'text-emerald-700' : 'text-amber-700'}>
                              {pack.sentAt ? new Date(pack.sentAt).toLocaleString('tr-TR') : 'Bekliyor'}
                            </strong>
                          </span>
                        </div>
                        {!pack.sentAt && (
                          <div className="flex items-center gap-1.5 pt-0.5">
                            <input
                              type="datetime-local"
                              value={
                                editingSendAt[pack.slug] ??
                                (pack.sendAt ? new Date(pack.sendAt).toISOString().slice(0, 16) : '')
                              }
                              onChange={(e) =>
                                setEditingSendAt((prev) => ({ ...prev, [pack.slug]: e.target.value }))
                              }
                              className="px-2 py-0.5 rounded border border-slate-200 bg-white text-[11px]"
                            />
                            <button
                              type="button"
                              onClick={() => void handleSaveSendAt(pack.slug)}
                              className="px-2 py-0.5 rounded bg-slate-800 text-white text-[10px] font-bold hover:bg-slate-900"
                            >
                              send_at Kaydet
                            </button>
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <button
                          type="button"
                          onClick={() => {
                            const target = window.prompt('Test maili gönderilecek adres:');
                            if (target) void handleSendPack(pack.slug, target);
                          }}
                          className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold"
                        >
                          Test Maili
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleSendPack(pack.slug)}
                          disabled={sending}
                          className="px-2.5 py-1 rounded-lg bg-[#2E6B6B] hover:bg-[#225151] text-white font-bold"
                        >
                          Abonelere Gönder ({subscribers.length})
                        </button>
                        {!pack.isLiveOnSite && (
                          <button
                            type="button"
                            onClick={() => void handlePublishPackNow(pack)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
                          >
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Hemen Yayınla</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 py-8 text-center">
                Henüz Sunday Pack oluşturulmamış. Soldaki formdan veya bot API’siyle ekleyebilirsin.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
