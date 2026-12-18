import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { PublishedDateBadge } from '@/components/PublishedDateBadge';
import { LessonPlanDownloadBox } from '@/components/LessonPlanDownloadBox';
import { LessonPlanVocabularySection } from '@/components/LessonPlanVocabularySection';
import { WorksheetCard } from '@/components/WorksheetCard';
import { FAQAccordion } from '@/components/FAQAccordion';
import { AdUnit } from '@/components/AdUnit';
import { NewsletterBox } from '@/components/NewsletterBox';
import {
  fetchPublishedLessonPlanBySlug,
  fetchPublishedLessonPlans,
} from '@/lib/lesson-plans-store';
import { fetchPublishedSongBySlug } from '@/lib/songs-store';
import { fetchPublishedMiniBookBySlug } from '@/lib/mini-books-store';
import { fetchAllWorksheets } from '@/lib/worksheets-store';
import { toWorksheetCardItem } from '@/lib/worksheet-slim';
import { TOOL_REGISTRY } from '@/data/tools';
import { getSiteUrl } from '@/config/site';
import {
  buildLessonPlanMetaDescription,
  resolveLessonPlanDocumentTitle,
} from '@/lib/lesson-plan-seo';
import { groupLessonVocabulary } from '@/lib/lesson-plan-vocabulary-media';
import { DEFAULT_OG_IMAGE } from '@/lib/seo-meta';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Clock,
  GraduationCap,
  Lightbulb,
  MessageSquareQuote,
  Music,
  Sparkles,
  Wrench,
} from 'lucide-react';

interface LessonPlanDetailProps {
  params: Promise<{ slug: string }>;
}

function renderSimpleMarkdown(md: string): React.ReactNode {
  const lines = md.split('\n');
  return lines.map((line, i) => {
    const trimmed = line.trim();
    if (!trimmed) return <div key={i} className="h-2" />;
    if (trimmed.startsWith('### ')) {
      return (
        <h3 key={i} className="text-base font-bold text-slate-900 mt-3 mb-1 font-heading">
          {trimmed.slice(4)}
        </h3>
      );
    }
    if (trimmed.startsWith('## ')) {
      return (
        <h2 key={i} className="text-lg font-bold text-slate-900 mt-4 mb-1.5 font-heading">
          {trimmed.slice(3)}
        </h2>
      );
    }
    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      return (
        <li key={i} className="ml-5 list-disc text-slate-700 text-sm leading-relaxed">
          {trimmed.slice(2)}
        </li>
      );
    }
    if (/^\d+\.\s/.test(trimmed)) {
      return (
        <li key={i} className="ml-5 list-decimal text-slate-700 text-sm leading-relaxed">
          {trimmed.replace(/^\d+\.\s/, '')}
        </li>
      );
    }
    return (
      <p key={i} className="text-sm text-slate-700 leading-relaxed">
        {trimmed}
      </p>
    );
  });
}

export async function generateStaticParams() {
  const plans = await fetchPublishedLessonPlans();
  if (plans.length === 0) {
    return [{ slug: '__placeholder__' }];
  }
  return plans.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: LessonPlanDetailProps): Promise<Metadata> {
  const { slug } = await params;
  const plan = await fetchPublishedLessonPlanBySlug(slug);
  if (!plan) {
    return {
      title: 'Lesson Plan Not Found',
      robots: { index: false, follow: false },
    };
  }

  const siteUrl = getSiteUrl();
  const pageUrl = `${siteUrl}/lesson-plans/${plan.slug}`;
  const { title, fullTitle } = resolveLessonPlanDocumentTitle(plan.seoTitle || plan.title);
  const description = buildLessonPlanMetaDescription(
    plan.metaDescription || plan.summary || `${plan.title} — free preschool ESL lesson plan.`
  );
  const ogImg =
    plan.pinterestPin || plan.coverImage || plan.previewImage || DEFAULT_OG_IMAGE.url;

  return {
    title,
    description,
    alternates: { canonical: pageUrl },
    openGraph: {
      title: fullTitle,
      description,
      url: pageUrl,
      type: 'article',
      images: [{ url: ogImg, alt: plan.title }],
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
      images: [ogImg],
    },
  };
}

async function LessonPlanDetailContent({ params }: LessonPlanDetailProps) {
  const { slug } = await params;
  const plan = await fetchPublishedLessonPlanBySlug(slug);
  if (!plan) notFound();

  const [allWorksheets, relatedSong, relatedMiniBook] = await Promise.all([
    fetchAllWorksheets(),
    plan.relatedSongSlug ? fetchPublishedSongBySlug(plan.relatedSongSlug) : Promise.resolve(null),
    plan.relatedMiniBookSlug
      ? fetchPublishedMiniBookBySlug(plan.relatedMiniBookSlug)
      : Promise.resolve(null),
  ]);

  const wsMap = new Map(allWorksheets.map((w) => [w.slug, w]));
  const relatedWorksheets = plan.relatedWorksheetSlugs
    .map((s) => wsMap.get(s))
    .filter((w): w is (typeof allWorksheets)[number] => Boolean(w));

  const toolList = Object.values(TOOL_REGISTRY);
  const relatedTools = plan.relatedToolSlugs
    .map((s) => toolList.find((t) => t.slug === s || t.path === `/tools/${s}`))
    .filter((t): t is (typeof toolList)[number] => Boolean(t));

  const siteUrl = getSiteUrl();
  const pageUrl = `${siteUrl}/lesson-plans/${plan.slug}`;
  const displayImg = plan.previewImage || plan.coverImage;
  const vocabularyGroups = groupLessonVocabulary(plan.vocabulary);
  const pageDescription = buildLessonPlanMetaDescription(
    plan.metaDescription || plan.summary || `${plan.title} — free preschool ESL lesson plan.`
  );

  const jsonLd: Record<string, unknown>[] = [
    {
      '@context': 'https://schema.org',
      '@type': 'LearningResource',
      name: plan.title,
      description: pageDescription,
      learningResourceType: 'Lesson Plan',
      educationalLevel: ['Preschool', 'Kindergarten'],
      timeRequired: `PT${plan.durationMinutes || 30}M`,
      isAccessibleForFree: true,
      inLanguage: 'en',
      url: pageUrl,
      ...(plan.objectives.length > 0 ? { teaches: plan.objectives } : {}),
      ...(displayImg ? { image: displayImg } : {}),
      ...(plan.publishedAt ? { datePublished: plan.publishedAt } : {}),
      dateModified: plan.updatedAt || plan.publishedAt || plan.createdAt,
      author: {
        '@type': 'Organization',
        name: 'KinderESL Teaching Team',
        url: siteUrl,
      },
      publisher: {
        '@type': 'Organization',
        name: 'KinderESL Teaching Team',
        url: siteUrl,
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
        { '@type': 'ListItem', position: 2, name: 'Lesson Plans', item: `${siteUrl}/lesson-plans` },
        { '@type': 'ListItem', position: 3, name: plan.title, item: pageUrl },
      ],
    },
  ];

  if (plan.faqs.length > 0) {
    jsonLd.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: plan.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    });
  }

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="bg-slate-50 border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumbs
            items={[
              { label: 'Lesson Plans', href: '/lesson-plans' },
              { label: plan.title },
            ]}
          />
        </div>
      </div>

      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 space-y-8">
        {/* Header */}
        <header className="space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {plan.theme && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-bold bg-[#F0F7F7] text-[#2E6B6B] border border-[#d0e3e3]">
                <Sparkles className="w-3.5 h-3.5 text-[#F2B544]" />
                <span className="capitalize">{plan.theme.replace(/-/g, ' ')}</span>
              </span>
            )}
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 font-medium">
              <ClipboardList className="w-3.5 h-3.5 text-slate-500" />
              <span>Preschool ESL Lesson Plan</span>
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight font-heading leading-tight">
            {plan.title}
          </h1>

          {plan.summary && (
            <div className="border-l-4 border-[#2E6B6B] pl-4 py-2.5 bg-[#F0F7F7]/60 rounded-r-xl text-sm sm:text-base text-slate-800 leading-relaxed">
              {plan.summary}
            </div>
          )}

          <p className="text-xs font-semibold text-slate-500 flex flex-wrap items-center gap-1.5">
            <span>
              Prepared by <span className="text-[#2E6B6B] font-bold">KinderESL Teaching Team</span>
              {' · '}
              100% Free for Preschool &amp; Kindergarten Classrooms
            </span>
            <PublishedDateBadge
              publishedAt={plan.publishedAt}
              updatedAt={plan.updatedAt}
              fallbackDate={plan.createdAt}
            />
          </p>
        </header>

        {/* At-a-Glance Info Bar */}
        <section className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {[
            { label: 'Age Range', value: `Ages ${plan.ageRange || '3–6'}` },
            { label: 'Duration', value: `${plan.durationMinutes || 30} min` },
            { label: 'Level', value: plan.level || 'Beginner' },
            { label: 'Prep Time', value: plan.prepTime || '5 min' },
            { label: 'Access', value: 'Free · No Signup' },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-3 shadow-2xs"
            >
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {item.label}
              </div>
              <div className="text-sm font-bold text-slate-900 mt-0.5">{item.value}</div>
            </div>
          ))}
        </section>

        {displayImg && (
          <figure className="overflow-hidden rounded-2xl border border-slate-200 bg-[#FAF8F3] shadow-2xs">
            <img
              src={displayImg}
              alt={`${plan.title} preview`}
              className="w-full h-auto object-cover"
            />
          </figure>
        )}

        {/* Download Box */}
        <LessonPlanDownloadBox
          slug={plan.slug}
          title={plan.title}
          pdfUrl={plan.pdfUrl}
          pdfUrlA4={plan.pdfUrlA4}
        />

        {/* Objectives & Materials */}
        {(plan.objectives.length > 0 || plan.materials.length > 0) && (
          <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {plan.objectives.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
                <h2 className="text-lg font-bold text-slate-900 font-heading flex items-center gap-2">
                  <GraduationCap className="w-5 h-5 text-[#2E6B6B]" />
                  <span>Learning Objectives</span>
                </h2>
                <ul className="space-y-2">
                  {plan.objectives.map((obj, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm text-slate-700">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{obj}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {plan.materials.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
                <h2 className="text-lg font-bold text-slate-900 font-heading flex items-center gap-2">
                  <ClipboardList className="w-5 h-5 text-[#2E6B6B]" />
                  <span>Materials Needed</span>
                </h2>
                <ul className="space-y-2">
                  {plan.materials.map((mat, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm text-slate-700">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#2E6B6B] shrink-0 mt-2" />
                      <span>{mat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        )}

        {vocabularyGroups.length > 0 && (
          <LessonPlanVocabularySection groups={vocabularyGroups} />
        )}

        {plan.sentenceFrames.length > 0 && (
          <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
            <h2 className="text-lg font-bold text-slate-900 font-heading flex items-center gap-2">
              <MessageSquareQuote className="w-5 h-5 text-[#2E6B6B]" />
              <span>Key Sentence Frames</span>
            </h2>
            <ul className="space-y-2">
              {plan.sentenceFrames.map((frame, idx) => (
                <li
                  key={idx}
                  className="px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200/80 text-sm font-semibold text-slate-800"
                >
                  &ldquo;{frame}&rdquo;
                </li>
              ))}
            </ul>
          </section>
        )}

        <AdUnit slotType="in-content" />

        {/* Step-by-Step Lesson Flow */}
        {plan.steps.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-2xl font-extrabold text-slate-900 font-heading flex items-center gap-2">
              <Clock className="w-5 h-5 text-[#2E6B6B]" />
              <span>Step-by-Step Lesson Flow</span>
            </h2>
            <div className="space-y-4">
              {plan.steps.map((step, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-2.5 shadow-2xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#2E6B6B] text-white text-xs font-bold">
                        {idx + 1}. {step.stage}
                      </span>
                      <h3 className="text-base font-bold text-slate-900 font-heading">
                        {step.title}
                      </h3>
                    </div>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 text-xs font-bold text-slate-600">
                      <Clock className="w-3 h-3" />
                      {step.duration}
                    </span>
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                    {step.instructions}
                  </p>
                  {step.teacherTip && (
                    <div className="flex items-start gap-2 rounded-xl bg-amber-50/70 border border-amber-200/80 px-3.5 py-2.5 text-xs text-amber-950">
                      <Lightbulb className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <div>
                        <strong className="font-bold">Teacher Tip:</strong> {step.teacherTip}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Teacher Tips & Differentiation */}
        {(plan.teacherTips || plan.differentiation) && (
          <section className="grid grid-cols-1 gap-6">
            {plan.teacherTips && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-2">
                <h2 className="text-xl font-bold text-slate-900 font-heading flex items-center gap-2">
                  <Lightbulb className="w-5 h-5 text-amber-500" />
                  <span>Classroom Teacher Tips</span>
                </h2>
                <div className="space-y-2">{renderSimpleMarkdown(plan.teacherTips)}</div>
              </div>
            )}
            {plan.differentiation && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-2">
                <h2 className="text-xl font-bold text-slate-900 font-heading">
                  Differentiation (Ages 3–4 vs. Ages 5–6)
                </h2>
                <div className="space-y-2">{renderSimpleMarkdown(plan.differentiation)}</div>
              </div>
            )}
          </section>
        )}

        {/* Connected KinderESL Resources */}
        {(relatedSong || relatedMiniBook || relatedWorksheets.length > 0 || relatedTools.length > 0) && (
          <section className="space-y-5 pt-2">
            <h2 className="text-2xl font-extrabold text-slate-900 font-heading">
              Connected KinderESL Classroom Materials
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {relatedSong && (
                <div className="rounded-2xl border border-rose-200 bg-rose-50/50 p-5 flex items-center justify-between gap-4">
                  <div className="space-y-1">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-rose-700">
                      <Music className="w-3.5 h-3.5" />
                      <span>Companion Song</span>
                    </span>
                    <h3 className="text-base font-bold text-slate-900 font-heading">
                      {relatedSong.title}
                    </h3>
                  </div>
                  <Link
                    href={`/songs/${relatedSong.slug}`}
                    className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shrink-0"
                  >
                    <span>Open</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              )}

              {relatedMiniBook && (
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5 flex items-center justify-between gap-4">
                  <div className="space-y-1">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>Foldable Mini Book</span>
                    </span>
                    <h3 className="text-base font-bold text-slate-900 font-heading">
                      {relatedMiniBook.title}
                    </h3>
                  </div>
                  <Link
                    href={`/mini-books/${relatedMiniBook.slug}`}
                    className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold shrink-0"
                  >
                    <span>Open</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              )}
            </div>

            {relatedTools.length > 0 && (
              <div className="flex flex-wrap gap-2.5">
                {relatedTools.map((tool) => (
                  <Link
                    key={tool.slug}
                    href={tool.path}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:border-[#2E6B6B] text-xs font-bold text-slate-800 hover:text-[#2E6B6B] transition-colors"
                  >
                    <Wrench className="w-3.5 h-3.5 text-[#2E6B6B]" />
                    <span>{tool.seoTitle}</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                ))}
              </div>
            )}

            {relatedWorksheets.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {relatedWorksheets.map((ws) => (
                  <WorksheetCard key={ws.slug} worksheet={toWorksheetCardItem(ws)} />
                ))}
              </div>
            )}
          </section>
        )}

        {/* FAQs */}
        {plan.faqs.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-2xl font-extrabold text-slate-900 font-heading">
              Lesson Plan FAQs
            </h2>
            <FAQAccordion items={plan.faqs} />
          </section>
        )}

        <NewsletterBox source={`lesson-plan-${plan.slug}`} />

        <div className="pt-4 border-t border-slate-200">
          <Link
            href="/lesson-plans"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#2E6B6B] hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to all lesson plans</span>
          </Link>
        </div>
      </article>
    </div>
  );
}

function LessonPlanDetailFallback() {
  return (
    <div
      className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14"
      aria-hidden="true"
    >
      <div className="h-4 w-36 rounded-full bg-slate-100" />
      <div className="mt-4 h-10 w-4/5 max-w-xl rounded-lg bg-slate-100" />
      <div className="mt-4 h-16 rounded-xl bg-slate-50 border border-slate-100" />
      <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="aspect-square rounded-2xl bg-slate-100" />
        ))}
      </div>
    </div>
  );
}

export default function LessonPlanDetailPage(props: LessonPlanDetailProps) {
  return (
    <Suspense fallback={<LessonPlanDetailFallback />}>
      <LessonPlanDetailContent {...props} />
    </Suspense>
  );
}
