'use client';

import React, { useState } from 'react';
import type { SiteSettings } from '@/types/worksheet';
import type { StorageInfo } from '@/lib/cms-storage';
import {
  Save,
  UserCheck,
  Mail,
  BarChart3,
  Share2,
  Plus,
  X,
  CheckCircle2,
  AlertCircle,
  KeyRound,
  Sparkles,
} from 'lucide-react';
import { ACTIVE_WHATS_NEW } from '@/config/whats-new';

interface AdminSettingsTabProps {
  settings: SiteSettings;
  storage: StorageInfo | null;
  onSaved: (next: SiteSettings, message: string) => void;
}

export function AdminSettingsTab({ settings, storage, onSaved }: AdminSettingsTabProps) {
  const [authorName, setAuthorName] = useState(settings.author.name);
  const [authorRole, setAuthorRole] = useState(settings.author.role);
  const [shortBio, setShortBio] = useState(settings.author.shortBio);
  const [fullBio, setFullBio] = useState(settings.author.fullBio);
  const [credentials, setCredentials] = useState<string[]>(settings.author.credentials || []);
  const [newCred, setNewCred] = useState('');

  const [contactEmail, setContactEmail] = useState(settings.contactEmail || '');
  const [pinterestHandle, setPinterestHandle] = useState(settings.pinterest.handle || '');
  const [pinterestUrl, setPinterestUrl] = useState(settings.pinterest.url || '');
  const [pinterestToken, setPinterestToken] = useState(
    settings.pinterest.verificationToken || ''
  );
  const [ga4Id, setGa4Id] = useState(settings.analytics?.ga4MeasurementId || '');
  const [gtmId, setGtmId] = useState(settings.analytics?.gtmContainerId || '');
  const [googleVerification, setGoogleVerification] = useState(
    settings.analytics?.googleSiteVerification || ''
  );

  const initialWn = settings.whatsNew || ACTIVE_WHATS_NEW;
  const [wnEnabled, setWnEnabled] = useState<boolean>(initialWn.enabled);
  const [wnId, setWnId] = useState<string>(initialWn.id);
  const [wnBadge, setWnBadge] = useState<string>(initialWn.badge);
  const [wnTitle, setWnTitle] = useState<string>(initialWn.title);
  const [wnDescription, setWnDescription] = useState<string>(initialWn.description);
  const [wnHref, setWnHref] = useState<string>(initialWn.href);
  const [wnCtaLabel, setWnCtaLabel] = useState<string>(initialWn.ctaLabel);
  const [wnImageUrl, setWnImageUrl] = useState<string>(initialWn.imageUrl);

  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const addCredential = () => {
    const val = newCred.trim();
    if (!val) return;
    setCredentials((prev) => [...prev, val]);
    setNewCred('');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg(null);

    const updated: SiteSettings = {
      ...settings,
      author: {
        ...settings.author,
        name: authorName.trim(),
        role: authorRole.trim(),
        shortBio: shortBio.trim(),
        fullBio: fullBio.trim(),
        credentials,
      },
      contactEmail: contactEmail.trim(),
      pinterest: {
        handle: pinterestHandle.trim(),
        url: pinterestUrl.trim(),
        verificationToken: pinterestToken.trim(),
      },
      analytics: {
        ga4MeasurementId: ga4Id.trim(),
        gtmContainerId: gtmId.trim(),
        googleSiteVerification: googleVerification.trim(),
      },
      whatsNew: {
        enabled: wnEnabled,
        id: wnId.trim() || ACTIVE_WHATS_NEW.id,
        badge: wnBadge.trim() || 'New',
        title: wnTitle.trim() || ACTIVE_WHATS_NEW.title,
        description: wnDescription.trim(),
        href: wnHref.trim() || '/games',
        ctaLabel: wnCtaLabel.trim() || 'Explore',
        imageUrl: wnImageUrl.trim() || ACTIVE_WHATS_NEW.imageUrl,
      },
    };

    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Ayarlar kaydedilemedi.');
      } else {
        const msg =
          data.commit?.mode === 'neon'
            ? "Site ayarları Neon Postgres'e kaydedildi ve canlıda yenilendi."
            : data.commit?.mode === 'github'
            ? `Ayarlar commit'lendi (${data.commit.commitSha?.slice(0, 7)}) — Vercel yeniden derleme başlatıldı.`
            : 'Site ayarları src/data/site-settings.json dosyasına kaydedildi.';
        onSaved(data.settings, msg);
      }
    } catch {
      setErrorMsg('Ayarlar kaydedilirken ağ hatası oluştu.');
    } finally {
      setSaving(false);
    }
  };

  const envItems = [
    {
      name: 'DATABASE_URL',
      ok: storage?.envStatus.hasDatabaseUrl ?? false,
      note: 'Çalışma kağıtları, talepler, ayarlar ve analitik için Neon Postgres bağlantı adresi',
    },
    {
      name: 'R2_ACCOUNT_ID / R2_* Anahtarları',
      ok: storage?.envStatus.hasR2Config ?? false,
      note: 'Cloudflare R2 erişim bilgileri + R2_PUBLIC_URL (https://cdn.kinderesl.com)',
    },
    {
      name: 'ADMIN_PASSWORD',
      ok: storage?.envStatus.hasAdminPassword ?? false,
      note: 'Vercel canlı ortamında /admin girişini açmak için gereklidir',
    },
    {
      name: 'NEXT_PUBLIC_SITE_URL',
      ok: storage?.envStatus.hasSiteUrl ?? false,
      note: 'Ana site adresi (https://www.kinderesl.com)',
    },
    {
      name: 'ENABLE_DOMAIN_REDIRECT',
      ok: storage?.envStatus.enableDomainRedirect ?? false,
      note: 'Eski kinderesl.vercel.app linklerini kalıcı olarak kinderesl.com adresine yönlendirir (301)',
    },
    {
      name: 'GITHUB_TOKEN',
      ok: storage?.envStatus.hasGithubToken ?? false,
      note: 'Opsiyonel eski yedek (Neon + R2 aktifken gerekmez)',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 font-heading">
          Yazar Profili, İletişim ve Entegrasyonlar
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          E-E-A-T eğitmen profilinizi, iletişim e-postanızı, Pinterest doğrulamasını ve GA4 takibini buradan ayarlayın.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {errorMsg && (
          <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Yazar E-E-A-T Bölümü */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <UserCheck className="w-4 h-4 text-[#2E6B6B]" />
            <h2 className="text-base font-bold text-slate-900 font-heading">
              Yazar Profili (Hakkında Sayfası ve Yazar Kutusu — Sitede İngilizce Görünür)
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Yazar Görünen Adı
              </label>
              <input
                type="text"
                required
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#2E6B6B]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Eğitmen Ünvanı / Rolü (İngilizce)
              </label>
              <input
                type="text"
                required
                value={authorRole}
                onChange={(e) => setAuthorRole(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#2E6B6B]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Kısa Biyografi (İngilizce — Kartlar ve yan menü)
            </label>
            <textarea
              rows={2}
              value={shortBio}
              onChange={(e) => setShortBio(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#2E6B6B]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Tam Biyografi (İngilizce — Hakkında sayfası &amp; genişletilmiş kutu)
            </label>
            <textarea
              rows={3}
              value={fullBio}
              onChange={(e) => setFullBio(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#2E6B6B]"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-700">
              Uzmanlık Rozetleri (Abartısız gerçek nitelikler — İngilizce)
            </label>
            <div className="flex flex-wrap gap-2">
              {credentials.map((cred, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F0F7F7] border border-[#d0e3e3] text-xs font-semibold text-[#2E6B6B]"
                >
                  <span>{cred}</span>
                  <button
                    type="button"
                    onClick={() => setCredentials((prev) => prev.filter((_, i) => i !== idx))}
                    className="hover:text-rose-600"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newCred}
                onChange={(e) => setNewCred(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addCredential();
                  }
                }}
                placeholder="Gerçek bir sertifika veya uzmanlık alanı ekleyin..."
                className="flex-1 px-3 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50"
              />
              <button
                type="button"
                onClick={addCredential}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700"
              >
                <Plus className="w-3.5 h-3.5" /> Ekle
              </button>
            </div>
          </div>
        </section>

        {/* İletişim, Pinterest & GA4 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <Mail className="w-4 h-4 text-[#2E6B6B]" />
              <h2 className="text-base font-bold text-slate-900 font-heading">
                İletişim ve Analitik
              </h2>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Herkese Açık İletişim E-postası (/contact ve yasal sayfalar)
              </label>
              <input
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                placeholder="hello@kinderesl.com"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#2E6B6B]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                <BarChart3 className="w-3.5 h-3.5 text-[#2E6B6B]" />
                <span>Google Analytics 4 Kimliği (Gizlilik Odaklı, Reklam Sinyalsiz)</span>
              </label>
              <input
                type="text"
                value={ga4Id}
                onChange={(e) => setGa4Id(e.target.value)}
                placeholder="G-XXXXXXXXXX"
                className="w-full px-3.5 py-2.5 text-sm font-mono rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#2E6B6B]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Google Tag Manager Kimliği (GTM-XXXXXXXX)
              </label>
              <input
                type="text"
                value={gtmId}
                onChange={(e) => setGtmId(e.target.value)}
                placeholder="GTM-WWVHMXSK"
                className="w-full px-3.5 py-2.5 text-sm font-mono rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#2E6B6B]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Google Search Console Doğrulama Kodu (google-site-verification)
              </label>
              <input
                type="text"
                value={googleVerification}
                onChange={(e) => setGoogleVerification(e.target.value)}
                placeholder="Search Console HTML etiketi içindeki content değerini yapıştırın..."
                className="w-full px-3.5 py-2.5 text-sm font-mono rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#2E6B6B]"
              />
              <p className="text-[11px] text-slate-500 mt-1.5 leading-relaxed">
                Site haritası{' '}
                <code className="font-mono bg-slate-100 px-1 rounded">
                  https://kinderesl.com/sitemap.xml
                </code>{' '}
                adresinde dinamik olarak aktiftir. Kaydettikten sonra Search Console içinde{' '}
                <code className="font-mono bg-slate-100 px-1 rounded">sitemap.xml</code> olarak ekleyebilirsiniz.
              </p>
            </div>
          </section>

          <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <Share2 className="w-4 h-4 text-red-600" />
              <h2 className="text-base font-bold text-slate-900 font-heading">
                Pinterest Entegrasyonu
              </h2>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Pinterest Kullanıcı Adı
              </label>
              <input
                type="text"
                value={pinterestHandle}
                onChange={(e) => setPinterestHandle(e.target.value)}
                placeholder="@kinderesl"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 bg-slate-50 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Pinterest Profil URL (Schema.org sameAs)
              </label>
              <input
                type="url"
                value={pinterestUrl}
                onChange={(e) => setPinterestUrl(e.target.value)}
                placeholder="https://www.pinterest.com/kinderesl"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 bg-slate-50 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Domain Doğrulama Kodu (p:domain_verify)
              </label>
              <input
                type="text"
                value={pinterestToken}
                onChange={(e) => setPinterestToken(e.target.value)}
                placeholder="Pinterest meta doğrulama kodunu yapıştırın..."
                className="w-full px-3.5 py-2.5 text-sm font-mono rounded-xl border border-slate-200 bg-slate-50 focus:bg-white"
              />
            </div>
          </section>
        </div>

        {/* Sağ Alt Köşe Duyuru Kartı (What's New Toast) */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#F2B544]" />
              <div>
                <h2 className="text-base font-bold text-slate-900 font-heading">
                  Duyuru Kartı (What&apos;s New Köşe Popup)
                </h2>
                <p className="text-xs text-slate-500">
                  Ziyaretçilere sayfa açıldıktan 1.2 sn sonra sağ alt köşede görünür (/games* ve /admin* hariç).
                </p>
              </div>
            </div>
            <label className="inline-flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={wnEnabled}
                onChange={(e) => setWnEnabled(e.target.checked)}
                className="w-4 h-4 accent-[#2E6B6B] rounded"
              />
              <span className="text-xs font-bold text-slate-800">
                {wnEnabled ? 'Aktif' : 'Kapalı'}
              </span>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Rozet (Badge)
              </label>
              <input
                type="text"
                value={wnBadge}
                onChange={(e) => setWnBadge(e.target.value)}
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 bg-slate-50 focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Duyuru ID (Değiştirince herkes 1 kez daha görür)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={wnId}
                  onChange={(e) => setWnId(e.target.value)}
                  className="flex-1 px-3.5 py-2 text-xs font-mono rounded-xl border border-slate-200 bg-slate-50 focus:bg-white"
                />
                <button
                  type="button"
                  onClick={() => setWnId(`whats-new-${Date.now()}`)}
                  className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 shrink-0"
                >
                  Yeni ID
                </button>
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Başlık
              </label>
              <input
                type="text"
                value={wnTitle}
                onChange={(e) => setWnTitle(e.target.value)}
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 bg-slate-50 focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Hedef Link (örn. /games, /tools/...)
              </label>
              <input
                type="text"
                value={wnHref}
                onChange={(e) => setWnHref(e.target.value)}
                className="w-full px-3.5 py-2 text-sm font-mono rounded-xl border border-slate-200 bg-slate-50 focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Buton Yazısı
              </label>
              <input
                type="text"
                value={wnCtaLabel}
                onChange={(e) => setWnCtaLabel(e.target.value)}
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 bg-slate-50 focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Görsel URL
              </label>
              <input
                type="text"
                value={wnImageUrl}
                onChange={(e) => setWnImageUrl(e.target.value)}
                className="w-full px-3.5 py-2 text-xs font-mono rounded-xl border border-slate-200 bg-slate-50 focus:bg-white"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Kısa Açıklama
              </label>
              <input
                type="text"
                value={wnDescription}
                onChange={(e) => setWnDescription(e.target.value)}
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 bg-slate-50 focus:bg-white"
              />
            </div>
          </div>
        </section>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2E6B6B] hover:bg-[#235353] text-white text-xs sm:text-sm font-bold shadow-xs transition-colors disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Kaydediliyor...' : 'Site Ayarlarını Kaydet'}</span>
          </button>
        </div>
      </form>

      {/* Salt Okunur Ortam Değişkenleri Durumu */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <KeyRound className="w-4 h-4 text-[#2E6B6B]" />
          <h2 className="text-base font-bold text-slate-900 font-heading">
            Sunucu Ortam Değişkenleri Durumu (Maskeli)
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {envItems.map((env) => (
            <div
              key={env.name}
              className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 flex items-start gap-2.5"
            >
              {env.ok ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
              )}
              <div>
                <p className="text-xs font-mono font-bold text-slate-900">{env.name}</p>
                <p className="text-[11px] text-slate-500 mt-0.5">{env.note}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
