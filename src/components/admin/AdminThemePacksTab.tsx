'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import type { LessonPlanFaq } from '@/types/lesson-plan';
import type { ThemePackRecord, ThemePackStatus } from '@/types/theme-pack';
import {
  formatVocabularyForEditor,
  parseVocabularyInput,
} from '@/lib/lesson-plan-vocabulary';
import {
  ArrowDown,
  ArrowUp,
  Calendar,
  ExternalLink,
  Layers,
  Loader2,
  Pencil,
  Plus,
  Send,
  Trash2,
  X,
} from 'lucide-react';

interface AdminThemePacksTabProps {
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

export function AdminThemePacksTab({ onToast }: AdminThemePacksTabProps) {
  const [packs, setPacks] = useState<ThemePackRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Core fields
  const [slug, setSlug] = useState('');
  const [title, setTitle] = useState('');
  const [seoTitle, setSeoTitle] = useState('');
  const [metaDescription, setMetaDescription] = useState('');
  const [summary, setSummary] = useState('');
  const [theme, setTheme] = useState('');
  const [ageRange, setAgeRange] = useState('3–6');
  const [level, setLevel] = useState('Beginner');
  const [durationLabel, setDurationLabel] = useState('1 Week / 5 Lessons');
  const [prepTime, setPrepTime] = useState('5 min');
  const [isAllFree, setIsAllFree] = useState(true);

  // Content fields
  const [whatIsInsideText, setWhatIsInsideText] = useState('');
  const [howToUse, setHowToUse] = useState('');
  const [vocabularyText, setVocabularyText] = useState('');
  const [teacherTips, setTeacherTips] = useState('');
  const [faqs, setFaqs] = useState<LessonPlanFaq[]>([]);

  // Related slugs
  const [relatedLessonPlanSlugsText, setRelatedLessonPlanSlugsText] = useState('');
  const [relatedWorksheetSlugsText, setRelatedWorksheetSlugsText] = useState('');
  const [relatedMiniBookSlugsText, setRelatedMiniBookSlugsText] = useState('');
  const [relatedSongSlugsText, setRelatedSongSlugsText] = useState('');
  const [relatedToolSlugsText, setRelatedToolSlugsText] = useState('');
  const [relatedGameSlugsText, setRelatedGameSlugsText] = useState('');
  const [relatedListenSlugsText, setRelatedListenSlugsText] = useState('');

  // URLs & Files
  const [packPdfUrl, setPackPdfUrl] = useState('');
  const [packPdfA4Url, setPackPdfA4Url] = useState('');
  const [pdfPageCount, setPdfPageCount] = useState('');
  const [bundledWorksheetCount, setBundledWorksheetCount] = useState('');
  const [bundledWorksheetSlugsText, setBundledWorksheetSlugsText] = useState('');
  const [coverImageUrl, setCoverImageUrl] = useState('');
  const [previewImageUrl, setPreviewImageUrl] = useState('');
  const [pinterestPinUrl, setPinterestPinUrl] = useState('');

  const [packPdfFile, setPackPdfFile] = useState<File | null>(null);
  const [packPdfA4File, setPackPdfA4File] = useState<File | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [previewFile, setPreviewFile] = useState<File | null>(null);
  const [pinFile, setPinFile] = useState<File | null>(null);

  // Status
  const [status, setStatus] = useState<ThemePackStatus>('draft');
  const [publishAtLocal, setPublishAtLocal] = useState('');

  const loadPacks = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/theme-packs', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load theme packs');
      setPacks(data.themePacks || []);
    } catch (err) {
      onToast('err', err instanceof Error ? err.message : 'Failed to load theme packs');
    } finally {
      setLoading(false);
    }
  }, [onToast]);

  useEffect(() => {
    loadPacks();
  }, [loadPacks]);

  const resetForm = () => {
    setEditingSlug(null);
    setSlug('');
    setTitle('');
    setSeoTitle('');
    setMetaDescription('');
    setSummary('');
    setTheme('');
    setAgeRange('3–6');
    setLevel('Beginner');
    setDurationLabel('1 Week / 5 Lessons');
    setPrepTime('5 min');
    setIsAllFree(true);
    setWhatIsInsideText('');
    setHowToUse('');
    setVocabularyText('');
    setTeacherTips('');
    setFaqs([]);
    setRelatedLessonPlanSlugsText('');
    setRelatedWorksheetSlugsText('');
    setRelatedMiniBookSlugsText('');
    setRelatedSongSlugsText('');
    setRelatedToolSlugsText('');
    setRelatedGameSlugsText('');
    setRelatedListenSlugsText('');
    setPackPdfUrl('');
    setPackPdfA4Url('');
    setPdfPageCount('');
    setBundledWorksheetCount('');
    setBundledWorksheetSlugsText('');
    setCoverImageUrl('');
    setPreviewImageUrl('');
    setPinterestPinUrl('');
    setPackPdfFile(null);
    setPackPdfA4File(null);
    setCoverFile(null);
    setPreviewFile(null);
    setPinFile(null);
    setStatus('draft');
    setPublishAtLocal('');
  };

  const startEdit = (pack: ThemePackRecord) => {
    setEditingSlug(pack.slug);
    setSlug(pack.slug);
    setTitle(pack.title);
    setSeoTitle(pack.seoTitle || '');
    setMetaDescription(pack.metaDescription || '');
    setSummary(pack.summary || '');
    setTheme(pack.theme || '');
    setAgeRange(pack.ageRange || '3–6');
    setLevel(pack.level || 'Beginner');
    setDurationLabel(pack.durationLabel || '1 Week / 5 Lessons');
    setPrepTime(pack.prepTime || '5 min');
    setIsAllFree(pack.isAllFree);
    setWhatIsInsideText((pack.whatIsInside || []).join('\n'));
    setHowToUse(pack.howToUse || '');
    setVocabularyText(formatVocabularyForEditor(pack.vocabulary || []));
    setTeacherTips(pack.teacherTips || '');
    setFaqs((pack.faqs || []).map((f) => ({ ...f })));
    setRelatedLessonPlanSlugsText((pack.relatedLessonPlanSlugs || []).join(', '));
    setRelatedWorksheetSlugsText((pack.relatedWorksheetSlugs || []).join(', '));
    setRelatedMiniBookSlugsText((pack.relatedMiniBookSlugs || []).join(', '));
    setRelatedSongSlugsText((pack.relatedSongSlugs || []).join(', '));
    setRelatedToolSlugsText((pack.relatedToolSlugs || []).join(', '));
    setRelatedGameSlugsText((pack.relatedGameSlugs || []).join(', '));
    setRelatedListenSlugsText((pack.relatedListenSlugs || []).join(', '));
    setPackPdfUrl(pack.packPdfUrl || '');
    setPackPdfA4Url(pack.packPdfA4Url || '');
    setPdfPageCount(pack.pdfPageCount ? String(pack.pdfPageCount) : '');
    setBundledWorksheetCount(
      pack.bundledWorksheetCount ? String(pack.bundledWorksheetCount) : ''
    );
    setBundledWorksheetSlugsText((pack.bundledWorksheetSlugs || []).join(', '));
    setCoverImageUrl(pack.coverImageUrl || '');
    setPreviewImageUrl(pack.previewImageUrl || '');
    setPinterestPinUrl(pack.pinterestPinUrl || '');
    setPackPdfFile(null);
    setPackPdfA4File(null);
    setCoverFile(null);
    setPreviewFile(null);
    setPinFile(null);
    setStatus(pack.status);
    setPublishAtLocal(toDatetimeLocalValue(pack.publishAt));
    setShowForm(true);
  };

  const splitLinesOrCommas = (raw: string, allowCommas = false): string[] => {
    const pattern = allowCommas ? /[\n,]+/ : /\n+/;
    return raw
      .split(pattern)
      .map((s) => s.trim())
      .filter(Boolean);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      fd.set('slug', slug.trim().toLowerCase());
      fd.set('title', title.trim());
      fd.set('seoTitle', seoTitle.trim());
      fd.set('metaDescription', metaDescription.trim());
      fd.set('summary', summary.trim());
      fd.set('theme', theme.trim().toLowerCase());
      fd.set('ageRange', ageRange.trim() || '3–6');
      fd.set('level', level.trim() || 'Beginner');
      fd.set('durationLabel', durationLabel.trim() || '1 Week / 5 Lessons');
      fd.set('prepTime', prepTime.trim() || '5 min');
      fd.set('isAllFree', String(isAllFree));
      fd.set('whatIsInside', JSON.stringify(splitLinesOrCommas(whatIsInsideText, false)));
      fd.set('howToUse', howToUse);
      fd.set('vocabulary', JSON.stringify(parseVocabularyInput(vocabularyText)));
      fd.set('teacherTips', teacherTips);
      fd.set(
        'faqs',
        JSON.stringify(faqs.filter((f) => f.question.trim() && f.answer.trim()))
      );
      fd.set(
        'relatedLessonPlanSlugs',
        JSON.stringify(splitLinesOrCommas(relatedLessonPlanSlugsText, true))
      );
      fd.set(
        'relatedWorksheetSlugs',
        JSON.stringify(splitLinesOrCommas(relatedWorksheetSlugsText, true))
      );
      fd.set(
        'relatedMiniBookSlugs',
        JSON.stringify(splitLinesOrCommas(relatedMiniBookSlugsText, true))
      );
      fd.set(
        'relatedSongSlugs',
        JSON.stringify(splitLinesOrCommas(relatedSongSlugsText, true))
      );
      fd.set(
        'relatedToolSlugs',
        JSON.stringify(splitLinesOrCommas(relatedToolSlugsText, true))
      );
      fd.set(
        'relatedGameSlugs',
        JSON.stringify(splitLinesOrCommas(relatedGameSlugsText, true))
      );
      fd.set(
        'relatedListenSlugs',
        JSON.stringify(splitLinesOrCommas(relatedListenSlugsText, true))
      );
      fd.set('pdfPageCount', pdfPageCount.trim());
      fd.set('bundledWorksheetCount', bundledWorksheetCount.trim());
      fd.set(
        'bundledWorksheetSlugs',
        JSON.stringify(splitLinesOrCommas(bundledWorksheetSlugsText, true))
      );
      fd.set('status', status);
      fd.set(
        'publishAt',
        publishAtLocal ? new Date(publishAtLocal).toISOString() : ''
      );

      if (packPdfFile) fd.set('packPdf', packPdfFile);
      else fd.set('packPdfUrl', packPdfUrl.trim());

      if (packPdfA4File) fd.set('packPdfA4', packPdfA4File);
      else fd.set('packPdfA4Url', packPdfA4Url.trim());

      if (coverFile) fd.set('coverImage', coverFile);
      else fd.set('coverImageUrl', coverImageUrl.trim());

      if (previewFile) fd.set('previewImage', previewFile);
      else fd.set('previewImageUrl', previewImageUrl.trim());

      if (pinFile) fd.set('pinterestPin', pinFile);
      else fd.set('pinterestPinUrl', pinterestPinUrl.trim());

      const targetUrl = editingSlug
        ? `/api/admin/theme-packs/${encodeURIComponent(editingSlug)}`
        : '/api/admin/theme-packs?upsert=true';
      const method = editingSlug ? 'PATCH' : 'POST';

      const res = await fetch(targetUrl, { method, body: fd });
      const data = await res.json();
      if (!res.ok) {
        const fieldDetail = data.fields
          ? Object.entries(data.fields)
              .filter(([, v]) => Boolean(v))
              .map(([k, v]) => `${k}: ${v}`)
              .join(' | ')
          : '';
        throw new Error(fieldDetail || data.error || 'Failed to save theme pack');
      }

      onToast('ok', editingSlug ? 'Theme pack updated.' : 'Theme pack saved.');
      setShowForm(false);
      resetForm();
      await loadPacks();
    } catch (err) {
      onToast('err', err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleQuickPublish = async (pack: ThemePackRecord) => {
    try {
      const res = await fetch(
        `/api/admin/theme-packs/${encodeURIComponent(pack.slug)}`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: 'published', publishAt: null }),
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to publish');
      onToast('ok', `Published "${pack.title}"`);
      await loadPacks();
    } catch (err) {
      onToast('err', err instanceof Error ? err.message : 'Publish failed');
    }
  };

  const handleDelete = async (pack: ThemePackRecord) => {
    if (!confirm(`Delete theme pack "${pack.title}" (${pack.slug})?`)) return;
    try {
      const res = await fetch(
        `/api/admin/theme-packs/${encodeURIComponent(pack.slug)}`,
        { method: 'DELETE' }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Delete failed');
      onToast('ok', `Deleted "${pack.slug}"`);
      await loadPacks();
    } catch (err) {
      onToast('err', err instanceof Error ? err.message : 'Delete failed');
    }
  };

  const moveFaq = (idx: number, dir: -1 | 1) => {
    const next = [...faqs];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target], next[idx]];
    setFaqs(next);
  };

  const countResources = (p: ThemePackRecord) =>
    p.relatedLessonPlanSlugs.length +
    p.relatedWorksheetSlugs.length +
    p.relatedMiniBookSlugs.length +
    p.relatedSongSlugs.length +
    p.relatedToolSlugs.length +
    p.relatedGameSlugs.length +
    p.relatedListenSlugs.length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 font-heading flex items-center gap-2">
            <Layers className="w-5 h-5 text-[#2E6B6B]" />
            <span>Complete Theme Packs ({packs.length})</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Bundle lesson plans, worksheets, mini books, songs, audio, games, and tools into 100% free complete theme packs.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2E6B6B] hover:bg-[#225151] text-white text-xs font-bold shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span>New Theme Pack</span>
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-slate-200 bg-white p-6 space-y-6 shadow-sm"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-base font-bold text-slate-900 font-heading">
              {editingSlug ? `Edit Theme Pack: ${editingSlug}` : 'Create Theme Pack'}
            </h3>
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                resetForm();
              }}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Slug (kebab-case) *
              </label>
              <input
                type="text"
                required
                disabled={Boolean(editingSlug)}
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="winter"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl disabled:bg-slate-50"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Winter Preschool ESL Complete Theme Pack"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                SEO Title (&le;70 chars)
              </label>
              <input
                type="text"
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
                maxLength={70}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Meta Description (&le;158 chars)
              </label>
              <input
                type="text"
                value={metaDescription}
                onChange={(e) => setMetaDescription(e.target.value)}
                maxLength={158}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Summary (1–2 sentences)
            </label>
            <textarea
              rows={2}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-6 gap-3 items-end">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Theme</label>
              <input
                type="text"
                value={theme}
                onChange={(e) => setTheme(e.target.value)}
                placeholder="winter"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Age Range</label>
              <input
                type="text"
                value={ageRange}
                onChange={(e) => setAgeRange(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Level</label>
              <input
                type="text"
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Duration Label</label>
              <input
                type="text"
                value={durationLabel}
                onChange={(e) => setDurationLabel(e.target.value)}
                placeholder="1 Week / 5 Lessons"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Prep Time</label>
              <input
                type="text"
                value={prepTime}
                onChange={(e) => setPrepTime(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
              />
            </div>
            <label className="flex items-center gap-2 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={isAllFree}
                onChange={(e) => setIsAllFree(e.target.checked)}
              />
              <span>100% Free</span>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                What&apos;s Inside (one highlight per line)
              </label>
              <textarea
                rows={4}
                value={whatIsInsideText}
                onChange={(e) => setWhatIsInsideText(e.target.value)}
                placeholder={"5-day preschool winter teaching sequence\n6 printable winter worksheets (US Letter & A4)"}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Target Vocabulary (comma/newline or JSON array of &#123; word, tier?, imageUrl?, audioUrl? &#125;)
              </label>
              <textarea
                rows={4}
                value={vocabularyText}
                onChange={(e) => setVocabularyText(e.target.value)}
                placeholder={'snow, snowman, hat, coat\nOr JSON: [{"word":"snow","tier":"core"}]'}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                How to Use This Theme Pack (Markdown)
              </label>
              <textarea
                rows={4}
                value={howToUse}
                onChange={(e) => setHowToUse(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Classroom Teacher Tips (Markdown)
              </label>
              <textarea
                rows={4}
                value={teacherTips}
                onChange={(e) => setTeacherTips(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
              />
            </div>
          </div>

          {/* Connected Resources */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 border-t border-slate-100 pt-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Related Lesson Plan Slugs
              </label>
              <input
                type="text"
                value={relatedLessonPlanSlugsText}
                onChange={(e) => setRelatedLessonPlanSlugsText(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Related Worksheet Slugs
              </label>
              <input
                type="text"
                value={relatedWorksheetSlugsText}
                onChange={(e) => setRelatedWorksheetSlugsText(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Related Mini Book Slugs
              </label>
              <input
                type="text"
                value={relatedMiniBookSlugsText}
                onChange={(e) => setRelatedMiniBookSlugsText(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Related Song Slugs
              </label>
              <input
                type="text"
                value={relatedSongSlugsText}
                onChange={(e) => setRelatedSongSlugsText(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Related Tool Slugs
              </label>
              <input
                type="text"
                value={relatedToolSlugsText}
                onChange={(e) => setRelatedToolSlugsText(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Related Game Slugs
              </label>
              <input
                type="text"
                value={relatedGameSlugsText}
                onChange={(e) => setRelatedGameSlugsText(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Related Listen Slugs
              </label>
              <input
                type="text"
                value={relatedListenSlugsText}
                onChange={(e) => setRelatedListenSlugsText(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
              />
            </div>
          </div>

          {/* FAQs */}
          <div className="space-y-3 border-t border-slate-100 pt-4">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
                FAQs ({faqs.length})
              </label>
              <button
                type="button"
                onClick={() => setFaqs([...faqs, { question: '', answer: '' }])}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F0F7F7] text-[#2E6B6B] text-xs font-bold"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add FAQ</span>
              </button>
            </div>
            {faqs.map((faq, idx) => (
              <div
                key={idx}
                className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#2E6B6B]">FAQ {idx + 1}</span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => moveFaq(idx, -1)}
                      disabled={idx === 0}
                      className="p-1 rounded bg-white border border-slate-200 text-slate-600 disabled:opacity-40"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveFaq(idx, 1)}
                      disabled={idx === faqs.length - 1}
                      className="p-1 rounded bg-white border border-slate-200 text-slate-600 disabled:opacity-40"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setFaqs(faqs.filter((_, i) => i !== idx))}
                      className="p-1 rounded bg-white border border-rose-200 text-rose-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <input
                  type="text"
                  value={faq.question}
                  onChange={(e) => {
                    const next = [...faqs];
                    next[idx] = { ...next[idx], question: e.target.value };
                    setFaqs(next);
                  }}
                  placeholder="Question"
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
                />
                <textarea
                  rows={2}
                  value={faq.answer}
                  onChange={(e) => {
                    const next = [...faqs];
                    next[idx] = { ...next[idx], answer: e.target.value };
                    setFaqs(next);
                  }}
                  placeholder="Answer"
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
                />
              </div>
            ))}
          </div>

          {/* File Uploads & URLs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 border-t border-slate-100 pt-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Combined Pack PDF (US Letter)
              </label>
              <input
                type="file"
                accept="application/pdf"
                onChange={(e) => setPackPdfFile(e.target.files?.[0] || null)}
                className="text-xs mb-1.5 block w-full"
              />
              <input
                type="text"
                value={packPdfUrl}
                onChange={(e) => setPackPdfUrl(e.target.value)}
                placeholder="https://cdn.kinderesl.com/..."
                className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Combined Pack PDF (A4)
              </label>
              <input
                type="file"
                accept="application/pdf"
                onChange={(e) => setPackPdfA4File(e.target.files?.[0] || null)}
                className="text-xs mb-1.5 block w-full"
              />
              <input
                type="text"
                value={packPdfA4Url}
                onChange={(e) => setPackPdfA4Url(e.target.value)}
                placeholder="https://cdn.kinderesl.com/..."
                className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Cover Image
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setCoverFile(e.target.files?.[0] || null)}
                className="text-xs mb-1.5 block w-full"
              />
              <input
                type="text"
                value={coverImageUrl}
                onChange={(e) => setCoverImageUrl(e.target.value)}
                placeholder="https://cdn.kinderesl.com/..."
                className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Preview Image
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setPreviewFile(e.target.files?.[0] || null)}
                className="text-xs mb-1.5 block w-full"
              />
              <input
                type="text"
                value={previewImageUrl}
                onChange={(e) => setPreviewImageUrl(e.target.value)}
                placeholder="https://cdn.kinderesl.com/..."
                className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Pinterest Pin
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setPinFile(e.target.files?.[0] || null)}
                className="text-xs mb-1.5 block w-full"
              />
              <input
                type="text"
                value={pinterestPinUrl}
                onChange={(e) => setPinterestPinUrl(e.target.value)}
                placeholder="https://cdn.kinderesl.com/..."
                className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Combined PDF Page Count (optional)
              </label>
              <input
                type="number"
                min={1}
                value={pdfPageCount}
                onChange={(e) => setPdfPageCount(e.target.value)}
                placeholder="13"
                className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Bundled Worksheets Count (optional)
              </label>
              <input
                type="number"
                min={1}
                value={bundledWorksheetCount}
                onChange={(e) => setBundledWorksheetCount(e.target.value)}
                placeholder="6"
                className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg"
              />
            </div>
            <div className="sm:col-span-2 lg:col-span-1">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Bundled Worksheet Slugs (optional)
              </label>
              <input
                type="text"
                value={bundledWorksheetSlugsText}
                onChange={(e) => setBundledWorksheetSlugsText(e.target.value)}
                placeholder="slug-1, slug-2"
                className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-slate-100 pt-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ThemePackStatus)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
              >
                <option value="draft">Draft</option>
                <option value="scheduled">Scheduled</option>
                <option value="published">Published</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Publish At (optional schedule)
              </label>
              <input
                type="datetime-local"
                value={publishAtLocal}
                onChange={(e) => setPublishAtLocal(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                resetForm();
              }}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#2E6B6B] hover:bg-[#225151] text-white text-xs font-bold disabled:opacity-60"
            >
              {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{editingSlug ? 'Update Theme Pack' : 'Save Theme Pack'}</span>
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="p-10 text-center text-sm text-slate-500">
          <Loader2 className="w-5 h-5 animate-spin mx-auto mb-2 text-[#2E6B6B]" />
          Loading theme packs...
        </div>
      ) : packs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-10 text-center text-sm text-slate-500">
          No theme packs yet. Click &ldquo;New Theme Pack&rdquo; or POST to{' '}
          <code className="px-1.5 py-0.5 rounded bg-white border border-slate-200 text-xs">
            /api/admin/theme-packs?upsert=true
          </code>
          .
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3 font-bold">Theme Pack</th>
                <th className="px-4 py-3 font-bold">Theme / Age</th>
                <th className="px-4 py-3 font-bold">Resources</th>
                <th className="px-4 py-3 font-bold">Status</th>
                <th className="px-4 py-3 font-bold">Downloads</th>
                <th className="px-4 py-3 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {packs.map((pack) => (
                <tr key={pack.slug} className="hover:bg-slate-50/60">
                  <td className="px-4 py-3">
                    <div className="font-bold text-slate-900">{pack.title}</div>
                    <div className="text-[11px] text-slate-500">{pack.slug}</div>
                  </td>
                  <td className="px-4 py-3 text-slate-700 capitalize">
                    <div>{pack.theme ? pack.theme.replace(/-/g, ' ') : '—'}</div>
                    <div className="text-[11px] text-slate-500">Ages {pack.ageRange}</div>
                  </td>
                  <td className="px-4 py-3 text-slate-700 font-semibold">
                    {countResources(pack)} linked
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold ${
                        pack.status === 'published'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : pack.status === 'scheduled'
                          ? 'bg-amber-50 text-amber-800 border border-amber-200'
                          : 'bg-slate-100 text-slate-600 border border-slate-200'
                      }`}
                    >
                      {pack.status === 'scheduled' && <Calendar className="w-3 h-3" />}
                      {pack.status}
                    </span>
                    {pack.status === 'scheduled' && pack.publishAt && (
                      <div className="text-[10px] text-slate-500 mt-0.5">
                        {formatIstanbulDate(pack.publishAt)}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3 font-semibold text-slate-700">
                    {pack.downloadCount}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1.5">
                      {pack.status === 'published' && (
                        <Link
                          href={`/theme-packs/${pack.slug}`}
                          target="_blank"
                          className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-[#2E6B6B] hover:bg-[#F0F7F7]"
                          title="View live"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </Link>
                      )}
                      {pack.status !== 'published' && (
                        <button
                          type="button"
                          onClick={() => handleQuickPublish(pack)}
                          className="p-1.5 rounded-lg border border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                          title="Publish now"
                        >
                          <Send className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => startEdit(pack)}
                        className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-[#2E6B6B] hover:bg-[#F0F7F7]"
                        title="Edit"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(pack)}
                        className="p-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50"
                        title="Delete"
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
  );
}
