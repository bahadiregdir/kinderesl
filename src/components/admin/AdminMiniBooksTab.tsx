'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import type { MiniBookRecord, MiniBookStatus } from '@/types/mini-book';
import {
  BookOpen,
  Calendar,
  ExternalLink,
  Loader2,
  Pencil,
  Plus,
  Send,
  Trash2,
  X,
} from 'lucide-react';

interface AdminMiniBooksTabProps {
  onToast: (type: 'ok' | 'err', text: string) => void;
}

function formatIstanbulDate(iso: string | null): string {
  if (!iso) return '—';
  try {
    return new Intl.DateTimeFormat('tr-TR', {
      timeZone: 'Europe/Istanbul',
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function toDatetimeLocalValue(iso: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export function AdminMiniBooksTab({ onToast }: AdminMiniBooksTabProps) {
  const [books, setBooks] = useState<MiniBookRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Form fields
  const [slug, setSlug] = useState('');
  const [title, setTitle] = useState('');
  const [seoTitle, setSeoTitle] = useState('');
  const [metaDescription, setMetaDescription] = useState('');
  const [theme, setTheme] = useState('');
  const [ageRange, setAgeRange] = useState('3-6');
  const [intro, setIntro] = useState('');
  const [howToUse, setHowToUse] = useState(
    '1. Print single-sided on US Letter or A4 paper.\n2. Fold in half lengthwise, then fold into quarters.\n3. Cut along the center slit and fold into an 8-page mini book.\n4. Read together and color the pictures!'
  );
  const [vocabularyText, setVocabularyText] = useState('');
  const [pageTextsText, setPageTextsText] = useState('');
  const [relatedSongSlug, setRelatedSongSlug] = useState('');
  const [relatedWorksheetSlugsText, setRelatedWorksheetSlugsText] = useState('');
  const [status, setStatus] = useState<MiniBookStatus>('published');
  const [publishAtLocal, setPublishAtLocal] = useState('');
  const [pdfUrl, setPdfUrl] = useState('');
  const [pdfUrlA4, setPdfUrlA4] = useState('');
  const [bigBookPdfUrl, setBigBookPdfUrl] = useState('');
  const [colorPdfUrl, setColorPdfUrl] = useState('');
  const [colorPdfUrlA4, setColorPdfUrlA4] = useState('');
  const [colorBigBookPdfUrl, setColorBigBookPdfUrl] = useState('');
  const [previewImage, setPreviewImage] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [pinterestPin, setPinterestPin] = useState('');

  // File refs
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pdfA4File, setPdfA4File] = useState<File | null>(null);
  const [bigBookFile, setBigBookFile] = useState<File | null>(null);
  const [colorPdfFile, setColorPdfFile] = useState<File | null>(null);
  const [colorPdfA4File, setColorPdfA4File] = useState<File | null>(null);
  const [colorBigBookFile, setColorBigBookFile] = useState<File | null>(null);
  const [previewFile, setPreviewFile] = useState<File | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [pinFile, setPinFile] = useState<File | null>(null);

  const loadBooks = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/mini-books');
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Mini books yüklenemedi.');
      setBooks(Array.isArray(data.miniBooks) ? data.miniBooks : []);
    } catch (err) {
      onToast('err', err instanceof Error ? err.message : 'Yükleme hatası');
    } finally {
      setLoading(false);
    }
  }, [onToast]);

  useEffect(() => {
    loadBooks();
  }, [loadBooks]);

  function resetForm() {
    setEditingSlug(null);
    setSlug('');
    setTitle('');
    setSeoTitle('');
    setMetaDescription('');
    setTheme('');
    setAgeRange('3-6');
    setIntro('');
    setHowToUse(
      '1. Print single-sided on US Letter or A4 paper.\n2. Fold in half lengthwise, then fold into quarters.\n3. Cut along the center slit and fold into an 8-page mini book.\n4. Read together and color the pictures!'
    );
    setVocabularyText('');
    setPageTextsText('');
    setRelatedSongSlug('');
    setRelatedWorksheetSlugsText('');
    setStatus('published');
    setPublishAtLocal('');
    setPdfUrl('');
    setPdfUrlA4('');
    setBigBookPdfUrl('');
    setColorPdfUrl('');
    setColorPdfUrlA4('');
    setColorBigBookPdfUrl('');
    setPreviewImage('');
    setCoverImage('');
    setPinterestPin('');
    setPdfFile(null);
    setPdfA4File(null);
    setBigBookFile(null);
    setColorPdfFile(null);
    setColorPdfA4File(null);
    setColorBigBookFile(null);
    setPreviewFile(null);
    setCoverFile(null);
    setPinFile(null);
  }

  function startEdit(book: MiniBookRecord) {
    setEditingSlug(book.slug);
    setSlug(book.slug);
    setTitle(book.title);
    setSeoTitle(book.seoTitle);
    setMetaDescription(book.metaDescription);
    setTheme(book.theme);
    setAgeRange(book.ageRange || '3-6');
    setIntro(book.intro);
    setHowToUse(book.howToUse);
    setVocabularyText(book.vocabulary.join(', '));
    setPageTextsText(book.pageTexts.join('\n'));
    setRelatedSongSlug(book.relatedSongSlug || '');
    setRelatedWorksheetSlugsText(book.relatedWorksheetSlugs.join(', '));
    setStatus(book.status);
    setPublishAtLocal(toDatetimeLocalValue(book.publishAt));
    setPdfUrl(book.pdfUrl);
    setPdfUrlA4(book.pdfUrlA4 || '');
    setBigBookPdfUrl(book.bigBookPdfUrl || '');
    setColorPdfUrl(book.colorPdfUrl || '');
    setColorPdfUrlA4(book.colorPdfUrlA4 || '');
    setColorBigBookPdfUrl(book.colorBigBookPdfUrl || '');
    setPreviewImage(book.previewImage || '');
    setCoverImage(book.coverImage || '');
    setPinterestPin(book.pinterestPin || '');
    setPdfFile(null);
    setPdfA4File(null);
    setBigBookFile(null);
    setColorPdfFile(null);
    setColorPdfA4File(null);
    setColorBigBookFile(null);
    setPreviewFile(null);
    setCoverFile(null);
    setPinFile(null);
    setShowForm(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      fd.set('slug', slug.trim().toLowerCase());
      fd.set('title', title.trim());
      fd.set('seoTitle', seoTitle.trim());
      fd.set('metaDescription', metaDescription.trim());
      fd.set('theme', theme.trim());
      fd.set('ageRange', ageRange.trim() || '3-6');
      fd.set('intro', intro);
      fd.set('howToUse', howToUse);
      fd.set(
        'vocabulary',
        JSON.stringify(
          vocabularyText
            .split(/[\n,]+/)
            .map((s) => s.trim())
            .filter(Boolean)
        )
      );
      fd.set(
        'pageTexts',
        JSON.stringify(
          pageTextsText
            .split('\n')
            .map((s) => s.trim())
            .filter(Boolean)
        )
      );
      fd.set('relatedSongSlug', relatedSongSlug.trim());
      fd.set(
        'relatedWorksheetSlugs',
        JSON.stringify(
          relatedWorksheetSlugsText
            .split(/[\n,]+/)
            .map((s) => s.trim())
            .filter(Boolean)
        )
      );
      fd.set('status', status);
      if (publishAtLocal) {
        fd.set('publishAt', new Date(publishAtLocal).toISOString());
      } else {
        fd.set('publishAt', '');
      }
      if (pdfUrl.trim()) fd.set('pdfUrl', pdfUrl.trim());
      if (pdfUrlA4.trim()) fd.set('pdfUrlA4', pdfUrlA4.trim());
      if (bigBookPdfUrl.trim()) fd.set('bigBookPdfUrl', bigBookPdfUrl.trim());
      if (colorPdfUrl.trim()) fd.set('colorPdfUrl', colorPdfUrl.trim());
      if (colorPdfUrlA4.trim()) fd.set('colorPdfUrlA4', colorPdfUrlA4.trim());
      if (colorBigBookPdfUrl.trim()) fd.set('colorBigBookPdfUrl', colorBigBookPdfUrl.trim());
      if (previewImage.trim()) fd.set('previewImage', previewImage.trim());
      if (coverImage.trim()) fd.set('coverImage', coverImage.trim());
      if (pinterestPin.trim()) fd.set('pinterestPin', pinterestPin.trim());

      if (pdfFile) fd.set('pdf', pdfFile);
      if (pdfA4File) fd.set('pdfA4', pdfA4File);
      if (bigBookFile) fd.set('bigBookPdf', bigBookFile);
      if (colorPdfFile) fd.set('colorPdf', colorPdfFile);
      if (colorPdfA4File) fd.set('colorPdfA4', colorPdfA4File);
      if (colorBigBookFile) fd.set('colorBigBookPdf', colorBigBookFile);
      if (previewFile) fd.set('previewImage', previewFile);
      if (coverFile) fd.set('coverImage', coverFile);
      if (pinFile) fd.set('pinterestPin', pinFile);

      const url = editingSlug
        ? `/api/admin/mini-books/${encodeURIComponent(editingSlug)}`
        : '/api/admin/mini-books?upsert=true';
      const method = editingSlug ? 'PATCH' : 'POST';

      const res = await fetch(url, { method, body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Kayıt başarısız.');

      onToast('ok', editingSlug ? 'Mini Book güncellendi.' : 'Mini Book kaydedildi.');
      setShowForm(false);
      resetForm();
      await loadBooks();
    } catch (err) {
      onToast('err', err instanceof Error ? err.message : 'Kayıt hatası');
    } finally {
      setSaving(false);
    }
  }

  async function handlePublishNow(book: MiniBookRecord) {
    try {
      const res = await fetch(`/api/admin/mini-books/${encodeURIComponent(book.slug)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'published', publishAt: null }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Yayınlanamadı.');
      onToast('ok', `"${book.title}" yayına alındı.`);
      await loadBooks();
    } catch (err) {
      onToast('err', err instanceof Error ? err.message : 'Yayın hatası');
    }
  }

  async function handleDelete(book: MiniBookRecord) {
    if (!window.confirm(`"${book.title}" mini kitabını silmek istediğine emin misin?`)) return;
    try {
      const res = await fetch(`/api/admin/mini-books/${encodeURIComponent(book.slug)}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Silinemedi.');
      onToast('ok', `"${book.slug}" silindi.`);
      await loadBooks();
    } catch (err) {
      onToast('err', err instanceof Error ? err.message : 'Silme hatası');
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 font-heading flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-[#2E6B6B]" />
            <span>Mini Books ({books.length})</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Katlanabilir okul öncesi mini kitapları yönetin, zamanlayın veya yeni PDF yükleyin.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (showForm) {
              setShowForm(false);
              resetForm();
            } else {
              resetForm();
              setShowForm(true);
            }
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#2E6B6B] hover:bg-[#235353] text-white text-xs font-bold transition-colors"
        >
          {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          <span>{showForm ? 'Formu Kapat' : '+ Yeni Mini Book'}</span>
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5 shadow-xs"
        >
          <h2 className="text-base font-bold text-slate-900 font-heading border-b border-slate-100 pb-3">
            {editingSlug ? `Düzenle: ${editingSlug}` : 'Yeni Mini Book Oluştur'}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Slug *</label>
              <input
                type="text"
                required
                disabled={Boolean(editingSlug)}
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="farm-animals-mini-book"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm disabled:bg-slate-100"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Başlık (Title) *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Farm Animals Foldable Mini Book"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                SEO Title ({seoTitle.length}/48)
              </label>
              <input
                type="text"
                maxLength={48}
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
                placeholder="Farm Animals Mini Book PDF"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Meta Description ({metaDescription.length}/158)
              </label>
              <input
                type="text"
                maxLength={158}
                value={metaDescription}
                onChange={(e) => setMetaDescription(e.target.value)}
                placeholder="Free printable 8-page foldable farm animals mini book..."
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Theme</label>
              <input
                type="text"
                value={theme}
                onChange={(e) => setTheme(e.target.value)}
                placeholder="farm, christmas, winter"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Age Range</label>
              <input
                type="text"
                value={ageRange}
                onChange={(e) => setAgeRange(e.target.value)}
                placeholder="3-6"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as MiniBookStatus)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white"
              >
                <option value="published">Published</option>
                <option value="scheduled">Scheduled</option>
                <option value="draft">Draft</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Publish At (Opsiyonel Zamanlama)
              </label>
              <input
                type="datetime-local"
                value={publishAtLocal}
                onChange={(e) => setPublishAtLocal(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Intro (Markdown)</label>
              <textarea
                rows={3}
                value={intro}
                onChange={(e) => setIntro(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">How to Use / Fold (Markdown)</label>
              <textarea
                rows={3}
                value={howToUse}
                onChange={(e) => setHowToUse(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Vocabulary (virgülle ayırın)
              </label>
              <textarea
                rows={2}
                value={vocabularyText}
                onChange={(e) => setVocabularyText(e.target.value)}
                placeholder="cow, pig, duck, sheep"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Page Texts (her satır 1 sayfa)
              </label>
              <textarea
                rows={3}
                value={pageTextsText}
                onChange={(e) => setPageTextsText(e.target.value)}
                placeholder={'Cover: On the Farm\nPage 1: I see a cow.'}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Related Song Slug
              </label>
              <input
                type="text"
                value={relatedSongSlug}
                onChange={(e) => setRelatedSongSlug(e.target.value)}
                placeholder="old-macdonald-farm-animals"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Related Worksheet Slugs (virgülle)
              </label>
              <input
                type="text"
                value={relatedWorksheetSlugsText}
                onChange={(e) => setRelatedWorksheetSlugsText(e.target.value)}
                placeholder="farm-animals-esl-vocabulary-and-tracing"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-slate-100 pt-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 block">PDF (US Letter) *</label>
              <input type="file" accept="application/pdf" onChange={(e) => setPdfFile(e.target.files?.[0] || null)} className="text-xs w-full" />
              <input type="text" value={pdfUrl} onChange={(e) => setPdfUrl(e.target.value)} placeholder="veya URL yapıştır" className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs" />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 block">PDF (A4 Opsiyonel)</label>
              <input type="file" accept="application/pdf" onChange={(e) => setPdfA4File(e.target.files?.[0] || null)} className="text-xs w-full" />
              <input type="text" value={pdfUrlA4} onChange={(e) => setPdfUrlA4(e.target.value)} placeholder="veya A4 URL" className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs" />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 block">Big Book PDF (Opsiyonel)</label>
              <input type="file" accept="application/pdf" onChange={(e) => setBigBookFile(e.target.files?.[0] || null)} className="text-xs w-full" />
              <input type="text" value={bigBookPdfUrl} onChange={(e) => setBigBookPdfUrl(e.target.value)} placeholder="veya Big Book URL" className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs" />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 block">Color PDF (Opsiyonel)</label>
              <input type="file" accept="application/pdf" onChange={(e) => setColorPdfFile(e.target.files?.[0] || null)} className="text-xs w-full" />
              <input type="text" value={colorPdfUrl} onChange={(e) => setColorPdfUrl(e.target.value)} placeholder="veya Color PDF URL" className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs" />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 block">Color PDF (A4 Opsiyonel)</label>
              <input type="file" accept="application/pdf" onChange={(e) => setColorPdfA4File(e.target.files?.[0] || null)} className="text-xs w-full" />
              <input type="text" value={colorPdfUrlA4} onChange={(e) => setColorPdfUrlA4(e.target.value)} placeholder="veya Color A4 URL" className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs" />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 block">Color Big Book PDF (Opsiyonel)</label>
              <input type="file" accept="application/pdf" onChange={(e) => setColorBigBookFile(e.target.files?.[0] || null)} className="text-xs w-full" />
              <input type="text" value={colorBigBookPdfUrl} onChange={(e) => setColorBigBookPdfUrl(e.target.value)} placeholder="veya Color Big Book URL" className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs" />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 block">Preview Image (Contact Sheet PNG)</label>
              <input type="file" accept="image/*" onChange={(e) => setPreviewFile(e.target.files?.[0] || null)} className="text-xs w-full" />
              <input type="text" value={previewImage} onChange={(e) => setPreviewImage(e.target.value)} placeholder="veya Preview URL" className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs" />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 block">Cover Image</label>
              <input type="file" accept="image/*" onChange={(e) => setCoverFile(e.target.files?.[0] || null)} className="text-xs w-full" />
              <input type="text" value={coverImage} onChange={(e) => setCoverImage(e.target.value)} placeholder="veya Cover URL" className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs" />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 block">Pinterest Pin (Opsiyonel)</label>
              <input type="file" accept="image/*" onChange={(e) => setPinFile(e.target.files?.[0] || null)} className="text-xs w-full" />
              <input type="text" value={pinterestPin} onChange={(e) => setPinterestPin(e.target.value)} placeholder="veya Pin URL" className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs" />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                resetForm();
              }}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700"
            >
              İptal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-xl bg-[#2E6B6B] hover:bg-[#235353] text-white text-xs font-bold disabled:opacity-60 inline-flex items-center gap-1.5"
            >
              {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{editingSlug ? 'Güncelle' : 'Kaydet'}</span>
            </button>
          </div>
        </form>
      )}

      {/* List */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xs">
        {loading ? (
          <div className="p-10 text-center text-xs text-slate-500">Yükleniyor...</div>
        ) : books.length === 0 ? (
          <div className="p-10 text-center text-xs text-slate-500">
            Henüz Mini Book eklenmemiş.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-bold">Mini Book</th>
                  <th className="px-4 py-3 font-bold">Theme / Age</th>
                  <th className="px-4 py-3 font-bold">Durum</th>
                  <th className="px-4 py-3 font-bold text-right">İndirme</th>
                  <th className="px-4 py-3 font-bold text-right">İşlemler</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {books.map((book) => (
                  <tr key={book.slug} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {book.coverImage ? (
                          <img
                            src={book.coverImage}
                            alt={book.title}
                            className="w-10 h-12 object-cover rounded-lg border border-slate-200 shrink-0"
                          />
                        ) : (
                          <div className="w-10 h-12 rounded-lg bg-[#F0F7F7] flex items-center justify-center text-[#2E6B6B] shrink-0">
                            <BookOpen className="w-4 h-4" />
                          </div>
                        )}
                        <div>
                          <div className="font-bold text-slate-900">{book.title}</div>
                          <div className="text-[11px] font-mono text-slate-400">{book.slug}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      <div>{book.theme || '—'}</div>
                      <div className="text-[11px] text-slate-400">Ages {book.ageRange}</div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold ${
                          book.status === 'published'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : book.status === 'scheduled'
                            ? 'bg-amber-50 text-amber-800 border border-amber-200'
                            : 'bg-slate-100 text-slate-700 border border-slate-200'
                        }`}
                      >
                        {book.status}
                      </span>
                      {book.publishAt && book.status === 'scheduled' && (
                        <div className="text-[10px] text-slate-500 mt-1 flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          <span>{formatIstanbulDate(book.publishAt)}</span>
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-slate-800 tabular-nums">
                      {book.downloadCount}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {book.status === 'published' && (
                          <Link
                            href={`/mini-books/${book.slug}`}
                            target="_blank"
                            className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600"
                            title="Canlı Sayfa"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </Link>
                        )}
                        {book.status !== 'published' && (
                          <button
                            type="button"
                            onClick={() => handlePublishNow(book)}
                            className="p-1.5 rounded-lg border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-700"
                            title="Hemen Yayınla"
                          >
                            <Send className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => startEdit(book)}
                          className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700"
                          title="Düzenle"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(book)}
                          className="p-1.5 rounded-lg border border-rose-200 hover:bg-rose-50 text-rose-600"
                          title="Sil"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
