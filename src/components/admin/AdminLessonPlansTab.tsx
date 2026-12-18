'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  LESSON_PLAN_META_DESCRIPTION_MAX,
  LESSON_PLAN_SEO_TITLE_MAX,
} from '@/lib/lesson-plan-seo';
import {
  formatVocabularyForEditor,
  parseVocabularyInput,
} from '@/lib/lesson-plan-vocabulary';
import type {
  LessonPlanFaq,
  LessonPlanRecord,
  LessonPlanStatus,
  LessonPlanStep,
} from '@/types/lesson-plan';
import {
  ArrowDown,
  ArrowUp,
  Calendar,
  ClipboardList,
  ExternalLink,
  Loader2,
  Pencil,
  Plus,
  Send,
  Trash2,
  X,
} from 'lucide-react';

interface AdminLessonPlansTabProps {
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

const DEFAULT_STEPS: LessonPlanStep[] = [
  { stage: 'Warm-Up', duration: '5 min', title: 'Circle Time Greeting & Song', instructions: '', teacherTip: '' },
  { stage: 'Presentation', duration: '7 min', title: 'Introduce Target Vocabulary', instructions: '', teacherTip: '' },
  { stage: 'Guided Practice', duration: '8 min', title: 'Printable Worksheet / Mini Book', instructions: '', teacherTip: '' },
  { stage: 'Active Game', duration: '7 min', title: 'Movement & Speaking Game', instructions: '', teacherTip: '' },
  { stage: 'Wrap-Up', duration: '3 min', title: 'Review & Goodbye Routine', instructions: '', teacherTip: '' },
];

export function AdminLessonPlansTab({ onToast }: AdminLessonPlansTabProps) {
  const [plans, setPlans] = useState<LessonPlanRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Core metadata
  const [slug, setSlug] = useState('');
  const [title, setTitle] = useState('');
  const [seoTitle, setSeoTitle] = useState('');
  const [metaDescription, setMetaDescription] = useState('');
  const [summary, setSummary] = useState('');
  const [theme, setTheme] = useState('');
  const [ageRange, setAgeRange] = useState('3–6');
  const [durationMinutes, setDurationMinutes] = useState('30');
  const [level, setLevel] = useState('Beginner');
  const [prepTime, setPrepTime] = useState('5 min');

  // Lists (newline/comma separated)
  const [objectivesText, setObjectivesText] = useState('');
  const [vocabularyText, setVocabularyText] = useState('');
  const [sentenceFramesText, setSentenceFramesText] = useState('');
  const [materialsText, setMaterialsText] = useState('');

  // Structured arrays
  const [steps, setSteps] = useState<LessonPlanStep[]>(DEFAULT_STEPS);
  const [faqs, setFaqs] = useState<LessonPlanFaq[]>([]);

  // Markdown sections
  const [teacherTips, setTeacherTips] = useState('');
  const [differentiation, setDifferentiation] = useState('');

  // Related slugs
  const [relatedSongSlug, setRelatedSongSlug] = useState('');
  const [relatedMiniBookSlug, setRelatedMiniBookSlug] = useState('');
  const [relatedWorksheetSlugsText, setRelatedWorksheetSlugsText] = useState('');
  const [relatedToolSlugsText, setRelatedToolSlugsText] = useState('');

  // Existing URLs & File inputs
  const [pdfUrl, setPdfUrl] = useState('');
  const [pdfUrlA4, setPdfUrlA4] = useState('');
  const [coverImageUrl, setCoverImageUrl] = useState('');
  const [previewImageUrl, setPreviewImageUrl] = useState('');
  const [pinterestPinUrl, setPinterestPinUrl] = useState('');

  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pdfA4File, setPdfA4File] = useState<File | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [previewFile, setPreviewFile] = useState<File | null>(null);
  const [pinFile, setPinFile] = useState<File | null>(null);

  // Publishing
  const [status, setStatus] = useState<LessonPlanStatus>('draft');
  const [publishAtLocal, setPublishAtLocal] = useState('');

  const loadPlans = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/lesson-plans', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load lesson plans');
      setPlans(data.lessonPlans || []);
    } catch (err) {
      onToast('err', err instanceof Error ? err.message : 'Failed to load lesson plans');
    } finally {
      setLoading(false);
    }
  }, [onToast]);

  useEffect(() => {
    loadPlans();
  }, [loadPlans]);

  const resetForm = () => {
    setEditingSlug(null);
    setSlug('');
    setTitle('');
    setSeoTitle('');
    setMetaDescription('');
    setSummary('');
    setTheme('');
    setAgeRange('3–6');
    setDurationMinutes('30');
    setLevel('Beginner');
    setPrepTime('5 min');
    setObjectivesText('');
    setVocabularyText('');
    setSentenceFramesText('');
    setMaterialsText('');
    setSteps(DEFAULT_STEPS.map((s) => ({ ...s })));
    setFaqs([]);
    setTeacherTips('');
    setDifferentiation('');
    setRelatedSongSlug('');
    setRelatedMiniBookSlug('');
    setRelatedWorksheetSlugsText('');
    setRelatedToolSlugsText('');
    setPdfUrl('');
    setPdfUrlA4('');
    setCoverImageUrl('');
    setPreviewImageUrl('');
    setPinterestPinUrl('');
    setPdfFile(null);
    setPdfA4File(null);
    setCoverFile(null);
    setPreviewFile(null);
    setPinFile(null);
    setStatus('draft');
    setPublishAtLocal('');
  };

  const startEdit = (plan: LessonPlanRecord) => {
    setEditingSlug(plan.slug);
    setSlug(plan.slug);
    setTitle(plan.title);
    setSeoTitle(plan.seoTitle || '');
    setMetaDescription(plan.metaDescription || '');
    setSummary(plan.summary || '');
    setTheme(plan.theme || '');
    setAgeRange(plan.ageRange || '3–6');
    setDurationMinutes(String(plan.durationMinutes || 30));
    setLevel(plan.level || 'Beginner');
    setPrepTime(plan.prepTime || '5 min');
    setObjectivesText((plan.objectives || []).join('\n'));
    setVocabularyText(formatVocabularyForEditor(plan.vocabulary || []));
    setSentenceFramesText((plan.sentenceFrames || []).join('\n'));
    setMaterialsText((plan.materials || []).join('\n'));
    setSteps(
      plan.steps && plan.steps.length > 0
        ? plan.steps.map((s) => ({ ...s, teacherTip: s.teacherTip || '' }))
        : DEFAULT_STEPS.map((s) => ({ ...s }))
    );
    setFaqs((plan.faqs || []).map((f) => ({ ...f })));
    setTeacherTips(plan.teacherTips || '');
    setDifferentiation(plan.differentiation || '');
    setRelatedSongSlug(plan.relatedSongSlug || '');
    setRelatedMiniBookSlug(plan.relatedMiniBookSlug || '');
    setRelatedWorksheetSlugsText((plan.relatedWorksheetSlugs || []).join(', '));
    setRelatedToolSlugsText((plan.relatedToolSlugs || []).join(', '));
    setPdfUrl(plan.pdfUrl || '');
    setPdfUrlA4(plan.pdfUrlA4 || '');
    setCoverImageUrl(plan.coverImage || '');
    setPreviewImageUrl(plan.previewImage || '');
    setPinterestPinUrl(plan.pinterestPin || '');
    setPdfFile(null);
    setPdfA4File(null);
    setCoverFile(null);
    setPreviewFile(null);
    setPinFile(null);
    setStatus(plan.status);
    setPublishAtLocal(toDatetimeLocalValue(plan.publishAt));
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
      fd.set('durationMinutes', String(Number(durationMinutes) || 30));
      fd.set('level', level.trim() || 'Beginner');
      fd.set('prepTime', prepTime.trim() || '5 min');
      fd.set('objectives', JSON.stringify(splitLinesOrCommas(objectivesText, false)));
      fd.set('vocabulary', JSON.stringify(parseVocabularyInput(vocabularyText)));
      fd.set('sentenceFrames', JSON.stringify(splitLinesOrCommas(sentenceFramesText, false)));
      fd.set('materials', JSON.stringify(splitLinesOrCommas(materialsText, false)));
      fd.set(
        'steps',
        JSON.stringify(steps.filter((s) => s.title.trim() || s.instructions.trim()))
      );
      fd.set(
        'faqs',
        JSON.stringify(faqs.filter((f) => f.question.trim() && f.answer.trim()))
      );
      fd.set('teacherTips', teacherTips);
      fd.set('differentiation', differentiation);
      fd.set('relatedSongSlug', relatedSongSlug.trim());
      fd.set('relatedMiniBookSlug', relatedMiniBookSlug.trim());
      fd.set(
        'relatedWorksheetSlugs',
        JSON.stringify(splitLinesOrCommas(relatedWorksheetSlugsText, true))
      );
      fd.set(
        'relatedToolSlugs',
        JSON.stringify(splitLinesOrCommas(relatedToolSlugsText, true))
      );
      fd.set('status', status);
      fd.set(
        'publishAt',
        publishAtLocal ? new Date(publishAtLocal).toISOString() : ''
      );

      if (pdfFile) fd.set('pdf', pdfFile);
      else fd.set('pdfUrl', pdfUrl.trim());

      if (pdfA4File) fd.set('pdfA4', pdfA4File);
      else fd.set('pdfUrlA4', pdfUrlA4.trim());

      if (coverFile) fd.set('coverImage', coverFile);
      else fd.set('coverImage', coverImageUrl.trim());

      if (previewFile) fd.set('previewImage', previewFile);
      else fd.set('previewImage', previewImageUrl.trim());

      if (pinFile) fd.set('pinterestPin', pinFile);
      else fd.set('pinterestPin', pinterestPinUrl.trim());

      const targetUrl = editingSlug
        ? `/api/admin/lesson-plans/${encodeURIComponent(editingSlug)}`
        : '/api/admin/lesson-plans?upsert=true';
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
        throw new Error(fieldDetail || data.error || 'Failed to save lesson plan');
      }

      onToast('ok', editingSlug ? 'Lesson plan updated.' : 'Lesson plan saved.');
      setShowForm(false);
      resetForm();
      await loadPlans();
    } catch (err) {
      onToast('err', err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleQuickPublish = async (plan: LessonPlanRecord) => {
    try {
      const res = await fetch(
        `/api/admin/lesson-plans/${encodeURIComponent(plan.slug)}`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: 'published', publishAt: null }),
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to publish');
      onToast('ok', `Published "${plan.title}"`);
      await loadPlans();
    } catch (err) {
      onToast('err', err instanceof Error ? err.message : 'Publish failed');
    }
  };

  const handleDelete = async (plan: LessonPlanRecord) => {
    if (!confirm(`Delete lesson plan "${plan.title}" (${plan.slug})?`)) return;
    try {
      const res = await fetch(
        `/api/admin/lesson-plans/${encodeURIComponent(plan.slug)}`,
        { method: 'DELETE' }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Delete failed');
      onToast('ok', `Deleted "${plan.slug}"`);
      await loadPlans();
    } catch (err) {
      onToast('err', err instanceof Error ? err.message : 'Delete failed');
    }
  };

  const moveStep = (idx: number, dir: -1 | 1) => {
    const next = [...steps];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target], next[idx]];
    setSteps(next);
  };

  const moveFaq = (idx: number, dir: -1 | 1) => {
    const next = [...faqs];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target], next[idx]];
    setFaqs(next);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 font-heading flex items-center gap-2">
            <ClipboardList className="w-5 h-5 text-[#2E6B6B]" />
            <span>Lesson Plans ({plans.length})</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Structured preschool ESL lesson plans (30-min stages, linked worksheets/songs/mini-books, optional Letter &amp; A4 PDFs).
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
          <span>New Lesson Plan</span>
        </button>
      </div>

      {/* Create / Edit Modal/Drawer */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-slate-200 bg-white p-6 space-y-6 shadow-sm"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-base font-bold text-slate-900 font-heading">
              {editingSlug ? `Edit Lesson Plan: ${editingSlug}` : 'Create Lesson Plan'}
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

          {/* Basic Info */}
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
                placeholder="farm-animals-esl-lesson-plan"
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
                placeholder="Farm Animals ESL Lesson Plan (Ages 3–6)"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                SEO Title (optional, &le;{LESSON_PLAN_SEO_TITLE_MAX} chars)
              </label>
              <input
                type="text"
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
                maxLength={LESSON_PLAN_SEO_TITLE_MAX}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Meta Description (&le;{LESSON_PLAN_META_DESCRIPTION_MAX} chars)
              </label>
              <input
                type="text"
                value={metaDescription}
                onChange={(e) => setMetaDescription(e.target.value)}
                maxLength={LESSON_PLAN_META_DESCRIPTION_MAX}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Answer-First Summary (1–2 sentences for GEO / top of page)
            </label>
            <textarea
              rows={2}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="A ready-to-teach 30-minute preschool ESL lesson plan introducing 6 farm animals..."
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>

          {/* At-a-Glance Metadata */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Theme</label>
              <input
                type="text"
                value={theme}
                onChange={(e) => setTheme(e.target.value)}
                placeholder="farm-animals"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Age Range</label>
              <input
                type="text"
                value={ageRange}
                onChange={(e) => setAgeRange(e.target.value)}
                placeholder="3–6"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Duration (min)</label>
              <input
                type="number"
                min={5}
                max={180}
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Level</label>
              <input
                type="text"
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                placeholder="Beginner"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Prep Time</label>
              <input
                type="text"
                value={prepTime}
                onChange={(e) => setPrepTime(e.target.value)}
                placeholder="5 min"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
              />
            </div>
          </div>

          {/* Objectives, Vocabulary, Sentence Frames, Materials */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Objectives (one per line)
              </label>
              <textarea
                rows={3}
                value={objectivesText}
                onChange={(e) => setObjectivesText(e.target.value)}
                placeholder="Identify and say 6 farm animal words..."
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Target Vocabulary (comma or newline separated)
              </label>
              <textarea
                rows={3}
                value={vocabularyText}
                onChange={(e) => setVocabularyText(e.target.value)}
                placeholder={'hat, coat, mittens (gloves)\nOr JSON: [{"word":"hat","tier":"core"},{"word":"icicle","tier":"extension"}]'}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
              />
              <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                Plain words stay a single list. For Core (ages 3–4) and Extension (ages 5–6), paste a JSON array of {'{ word, tier?, imageUrl?, audioUrl? }'}.
              </p>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Sentence Frames (one per line)
              </label>
              <textarea
                rows={3}
                value={sentenceFramesText}
                onChange={(e) => setSentenceFramesText(e.target.value)}
                placeholder={"Who says moo?\nIt's a cow!"}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Materials Needed (one per line)
              </label>
              <textarea
                rows={3}
                value={materialsText}
                onChange={(e) => setMaterialsText(e.target.value)}
                placeholder={"Printed farm flashcards\nCrayons"}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
              />
            </div>
          </div>

          {/* Step-by-Step Lesson Flow */}
          <div className="space-y-3 border-t border-slate-100 pt-4">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Lesson Steps ({steps.length})
              </label>
              <button
                type="button"
                onClick={() =>
                  setSteps([
                    ...steps,
                    { stage: 'Activity', duration: '5 min', title: '', instructions: '', teacherTip: '' },
                  ])
                }
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F0F7F7] text-[#2E6B6B] text-xs font-bold"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Step</span>
              </button>
            </div>
            <div className="space-y-3">
              {steps.map((step, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#2E6B6B]">Step {idx + 1}</span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => moveStep(idx, -1)}
                        disabled={idx === 0}
                        className="p-1 rounded bg-white border border-slate-200 text-slate-600 disabled:opacity-40"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveStep(idx, 1)}
                        disabled={idx === steps.length - 1}
                        className="p-1 rounded bg-white border border-slate-200 text-slate-600 disabled:opacity-40"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setSteps(steps.filter((_, i) => i !== idx))}
                        className="p-1 rounded bg-white border border-rose-200 text-rose-600"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                    <input
                      type="text"
                      value={step.stage}
                      onChange={(e) => {
                        const next = [...steps];
                        next[idx] = { ...next[idx], stage: e.target.value };
                        setSteps(next);
                      }}
                      placeholder="Stage (e.g. Warm-Up)"
                      className="px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
                    />
                    <input
                      type="text"
                      value={step.duration}
                      onChange={(e) => {
                        const next = [...steps];
                        next[idx] = { ...next[idx], duration: e.target.value };
                        setSteps(next);
                      }}
                      placeholder="Duration (e.g. 5 min)"
                      className="px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
                    />
                    <input
                      type="text"
                      value={step.title}
                      onChange={(e) => {
                        const next = [...steps];
                        next[idx] = { ...next[idx], title: e.target.value };
                        setSteps(next);
                      }}
                      placeholder="Step Title"
                      className="sm:col-span-2 px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={step.instructions}
                    onChange={(e) => {
                      const next = [...steps];
                      next[idx] = { ...next[idx], instructions: e.target.value };
                      setSteps(next);
                    }}
                    placeholder="Teacher instructions..."
                    className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
                  />
                  <input
                    type="text"
                    value={step.teacherTip || ''}
                    onChange={(e) => {
                      const next = [...steps];
                      next[idx] = { ...next[idx], teacherTip: e.target.value };
                      setSteps(next);
                    }}
                    placeholder="Optional teacher tip..."
                    className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Teacher Tips & Differentiation */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Teacher Tips (Markdown)
              </label>
              <textarea
                rows={4}
                value={teacherTips}
                onChange={(e) => setTeacherTips(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Differentiation (Ages 3–4 vs 5–6, Markdown)
              </label>
              <textarea
                rows={4}
                value={differentiation}
                onChange={(e) => setDifferentiation(e.target.value)}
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

          {/* Connected Resources */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-slate-100 pt-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Related Song Slug
              </label>
              <input
                type="text"
                value={relatedSongSlug}
                onChange={(e) => setRelatedSongSlug(e.target.value)}
                placeholder="who-says-moo"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Related Mini Book Slug
              </label>
              <input
                type="text"
                value={relatedMiniBookSlug}
                onChange={(e) => setRelatedMiniBookSlug(e.target.value)}
                placeholder="who-says-moo-mini-book"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Related Worksheet Slugs (comma separated)
              </label>
              <input
                type="text"
                value={relatedWorksheetSlugsText}
                onChange={(e) => setRelatedWorksheetSlugsText(e.target.value)}
                placeholder="farm-animals-esl-vocabulary-and-tracing, farm-animal-bingo-preschool"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Related Tool Slugs (comma separated)
              </label>
              <input
                type="text"
                value={relatedToolSlugsText}
                onChange={(e) => setRelatedToolSlugsText(e.target.value)}
                placeholder="flashcard-maker, bingo-maker"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
              />
            </div>
          </div>

          {/* File Uploads & URLs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 border-t border-slate-100 pt-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                US Letter PDF (upload or URL)
              </label>
              <input
                type="file"
                accept="application/pdf"
                onChange={(e) => setPdfFile(e.target.files?.[0] || null)}
                className="text-xs mb-1.5 block w-full"
              />
              <input
                type="text"
                value={pdfUrl}
                onChange={(e) => setPdfUrl(e.target.value)}
                placeholder="https://cdn.kinderesl.com/..."
                className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                A4 PDF (upload or URL)
              </label>
              <input
                type="file"
                accept="application/pdf"
                onChange={(e) => setPdfA4File(e.target.files?.[0] || null)}
                className="text-xs mb-1.5 block w-full"
              />
              <input
                type="text"
                value={pdfUrlA4}
                onChange={(e) => setPdfUrlA4(e.target.value)}
                placeholder="https://cdn.kinderesl.com/..."
                className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Cover Image (upload or URL)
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
                Preview Image (upload or URL)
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
                Pinterest Pin (upload or URL)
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
          </div>

          {/* Status & Schedule */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-slate-100 pt-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as LessonPlanStatus)}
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
              <span>{editingSlug ? 'Update Lesson Plan' : 'Save Lesson Plan'}</span>
            </button>
          </div>
        </form>
      )}

      {/* List */}
      {loading ? (
        <div className="p-10 text-center text-sm text-slate-500">
          <Loader2 className="w-5 h-5 animate-spin mx-auto mb-2 text-[#2E6B6B]" />
          Loading lesson plans...
        </div>
      ) : plans.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-10 text-center text-sm text-slate-500">
          No lesson plans yet. Click &ldquo;New Lesson Plan&rdquo; or POST to{' '}
          <code className="px-1.5 py-0.5 rounded bg-white border border-slate-200 text-xs">
            /api/admin/lesson-plans?upsert=true
          </code>
          .
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3 font-bold">Lesson Plan</th>
                <th className="px-4 py-3 font-bold">Theme / Age</th>
                <th className="px-4 py-3 font-bold">Duration</th>
                <th className="px-4 py-3 font-bold">Status</th>
                <th className="px-4 py-3 font-bold">Downloads</th>
                <th className="px-4 py-3 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {plans.map((plan) => (
                <tr key={plan.slug} className="hover:bg-slate-50/60">
                  <td className="px-4 py-3">
                    <div className="font-bold text-slate-900">{plan.title}</div>
                    <div className="text-[11px] text-slate-500">{plan.slug}</div>
                  </td>
                  <td className="px-4 py-3 text-slate-700 capitalize">
                    <div>{plan.theme ? plan.theme.replace(/-/g, ' ') : '—'}</div>
                    <div className="text-[11px] text-slate-500">Ages {plan.ageRange}</div>
                  </td>
                  <td className="px-4 py-3 text-slate-700 font-semibold">
                    {plan.durationMinutes} min
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold ${
                        plan.status === 'published'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : plan.status === 'scheduled'
                          ? 'bg-amber-50 text-amber-800 border border-amber-200'
                          : 'bg-slate-100 text-slate-600 border border-slate-200'
                      }`}
                    >
                      {plan.status === 'scheduled' && <Calendar className="w-3 h-3" />}
                      {plan.status}
                    </span>
                    {plan.status === 'scheduled' && plan.publishAt && (
                      <div className="text-[10px] text-slate-500 mt-0.5">
                        {formatIstanbulDate(plan.publishAt)}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3 font-semibold text-slate-700">
                    {plan.downloadCount}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1.5">
                      {plan.status === 'published' && (
                        <Link
                          href={`/lesson-plans/${plan.slug}`}
                          target="_blank"
                          className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-[#2E6B6B] hover:bg-[#F0F7F7]"
                          title="View live"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </Link>
                      )}
                      {plan.status !== 'published' && (
                        <button
                          type="button"
                          onClick={() => handleQuickPublish(plan)}
                          className="p-1.5 rounded-lg border border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                          title="Publish now"
                        >
                          <Send className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => startEdit(plan)}
                        className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-[#2E6B6B] hover:bg-[#F0F7F7]"
                        title="Edit"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(plan)}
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
