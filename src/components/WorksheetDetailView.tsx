'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Worksheet, WorksheetCardItem, type SiteSettings } from '@/types/worksheet';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { AuthorBox } from '@/components/AuthorBox';
import { PublishedDateBadge } from '@/components/PublishedDateBadge';
import { FAQAccordion } from '@/components/FAQAccordion';
import { AdUnit } from '@/components/AdUnit';
import { WorksheetCard } from '@/components/WorksheetCard';
import { PreDownloadModal } from '@/components/PreDownloadModal';
import { FeedbackTrigger } from '@/components/FeedbackTrigger';
import { useFeedback } from '@/context/FeedbackContext';
import { NewsletterBox } from '@/components/NewsletterBox';
import { useLessonPack } from '@/context/LessonPackContext';
import {
  recordWorksheetDownloadInDb,
  trackDownloadCtaClick,
  trackEvent,
  trackPdfDownload,
} from '@/lib/analytics';
import { triggerPdfFileDownload } from '@/lib/download-helper';
import {
  getRelatedToolsForWorksheet,
  getRelatedGamesForWorksheet,
} from '@/lib/related-tools';
import type { WorksheetInsights } from '@/lib/worksheet-enrichment';
import { TOOL_COUNT } from '@/data/tools';
import { getSiteUrl, toAbsoluteAssetUrl } from '@/config/site';
import {
  FileDown,
  Printer,
  CheckCircle2,
  Share2,
  ArrowRight,
  Layers,
  Lightbulb,
  Target,
  Bookmark,
  FolderHeart,
  Check,
  Search,
  ZoomIn,
  X,
  ChevronLeft,
  ChevronRight,
  Link2,
  MessageCircle,
  Wand2,
  Monitor,
  Play,
  Gamepad2,
  Volume2,
} from 'lucide-react';

interface WorksheetDetailViewProps {
  worksheet: Worksheet;
  relatedWorksheets: Array<Worksheet | WorksheetCardItem>;
  nextInSeriesWorksheet?: { slug: string; title: string } | null;
  author?: SiteSettings['author'];
  insights?: WorksheetInsights;
}

export function WorksheetDetailView({
  worksheet,
  relatedWorksheets,
  nextInSeriesWorksheet: providedNextInSeries = null,
  author,
  insights,
}: WorksheetDetailViewProps) {
  const [selectedImage, setSelectedImage] = useState(0);
  const [showStickyBar, setShowStickyBar] = useState(false);
  const [downloadModalOpen, setDownloadModalOpen] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [paperSize, setPaperSize] = useState<'letter' | 'a4'>('letter');
  const [downloadToast, setDownloadToast] = useState<{
    variant: 'color' | 'bw';
    paper: 'letter' | 'a4';
  } | null>(null);
  const hasColor = Boolean(worksheet.colorPdfPath);
  const [colorMode, setColorMode] = useState<'color' | 'bw'>(hasColor ? 'color' : 'bw');
  const { openFeedback } = useFeedback();
  const { hasItem, toggleItem } = useLessonPack();
  const inPack = hasItem(worksheet.slug);
  const relatedTools = getRelatedToolsForWorksheet(worksheet);
  const relatedGames = getRelatedGamesForWorksheet(worksheet);

  const effectiveColor = hasColor && colorMode === 'color';
  const activePreviewImages =
    effectiveColor && worksheet.colorPreviewImages && worksheet.colorPreviewImages.length > 0
      ? worksheet.colorPreviewImages
      : worksheet.previewImages;
  const safeSelectedImage = Math.min(
    selectedImage,
    Math.max(0, activePreviewImages.length - 1)
  );
  const activeRawPdfPath =
    effectiveColor && worksheet.colorPdfPath ? worksheet.colorPdfPath : worksheet.pdfPath;
  const activeFileSize =
    effectiveColor && worksheet.colorPdfFileSize
      ? worksheet.colorPdfFileSize
      : worksheet.pdfFileSize;

  const siteUrl = getSiteUrl();
  const currentUrl = `${siteUrl}/worksheets/${worksheet.slug}`;
  const directPdfUrl = toAbsoluteAssetUrl(activeRawPdfPath, siteUrl);
  const activePdfUrl =
    paperSize === 'a4'
      ? `/api/pdf/a4?slug=${encodeURIComponent(worksheet.slug)}${effectiveColor ? '&variant=color' : ''}`
      : directPdfUrl;

  const startDirectDownload = (
    variant: 'color' | 'bw',
    source: 'page' | 'sticky' | 'modal_retry'
  ) => {
    const resolvedVariant: 'color' | 'bw' = hasColor && variant === 'color' ? 'color' : 'bw';
    if (hasColor) setColorMode(resolvedVariant);
    const downloadUrl = `/api/pdf/download?slug=${encodeURIComponent(worksheet.slug)}&paper=${paperSize}&variant=${resolvedVariant}`;
    const downloadTitle = `${worksheet.title}${resolvedVariant === 'color' ? ' color' : ''}${
      paperSize === 'a4' ? ' a4' : ''
    }`;
    const trackedFileName = `${worksheet.slug}${resolvedVariant === 'color' ? '-color' : ''}${
      paperSize === 'a4' ? '-a4' : ''
    }.pdf`;

    trackDownloadCtaClick({
      slug: worksheet.slug,
      paper: paperSize,
      color: resolvedVariant,
      source,
    });
    recordWorksheetDownloadInDb({
      slug: worksheet.slug,
      paper: paperSize,
      color: resolvedVariant,
      source,
    });
    trackPdfDownload({
      slug: worksheet.slug,
      title: worksheet.title,
      subject: worksheet.subject,
      pages: worksheet.pages,
      paperSize,
      colorVariant: resolvedVariant,
      fileName: trackedFileName,
      source,
    });
    triggerPdfFileDownload(downloadUrl, downloadTitle);
    setDownloadToast({ variant: resolvedVariant, paper: paperSize });
  };
  const downloadCtaLabel =
    paperSize === 'a4'
      ? hasColor
        ? effectiveColor
          ? 'Download A4 Color PDF'
          : 'Download A4 B&W PDF'
        : 'Download A4 PDF'
      : hasColor
      ? effectiveColor
        ? 'Download Color PDF'
        : 'Download B&W PDF'
      : 'Download free PDF';

  const { title, description, quickSummary, teacherNote, whatsInside, faqs } = worksheet;

  // Pinterest URL
  const pinMediaUrl = toAbsoluteAssetUrl(worksheet.pinterestPinImage, siteUrl);
  const pinDescription = encodeURIComponent(
    `${title} - Free printable PDF for preschool and kindergarten teachers.`
  );
  const pinUrl = `https://www.pinterest.com/pin/create/button/?url=${encodeURIComponent(
    currentUrl
  )}&media=${encodeURIComponent(pinMediaUrl)}&description=${pinDescription}`;

  const whatsappShareUrl = `https://wa.me/?text=${encodeURIComponent(
    `Free printable preschool worksheet: ${title} (${currentUrl})`
  )}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(currentUrl);
    } catch {
      const input = document.createElement('input');
      input.value = currentUrl;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
    }
    setCopied(true);
    trackEvent('worksheet_share', { method: 'copy_link', slug: worksheet.slug });
    setTimeout(() => setCopied(false), 2500);
  };

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxOpen(false);
      } else if (e.key === 'ArrowRight' && activePreviewImages.length > 1) {
        setSelectedImage((i) => (i + 1) % activePreviewImages.length);
      } else if (e.key === 'ArrowLeft' && activePreviewImages.length > 1) {
        setSelectedImage(
          (i) => (i - 1 + activePreviewImages.length) % activePreviewImages.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxOpen, activePreviewImages.length]);

  // Scroll detection for mobile sticky download bar
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 480) {
        setShowStickyBar(true);
      } else {
        setShowStickyBar(false);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handlePrint = () => {
    const resolvedColor: 'color' | 'bw' = effectiveColor ? 'color' : 'bw';
    trackDownloadCtaClick({
      slug: worksheet.slug,
      paper: paperSize,
      color: resolvedColor,
      source: 'print',
    });
    trackEvent('worksheet_print', {
      slug: worksheet.slug,
      subject: worksheet.subject,
      paperSize,
      colorMode: resolvedColor,
    });
    recordWorksheetDownloadInDb({
      slug: worksheet.slug,
      paper: paperSize,
      color: resolvedColor,
      source: 'print',
    });
    const printWindow = window.open(activePdfUrl, '_blank');
    if (printWindow) {
      printWindow.focus();
    }
  };

  const breadcrumbItems = [
    { label: 'Worksheets', href: '/worksheets' },
    { label: worksheet.subjectName, href: `/worksheets/${worksheet.subject}` },
    { label: title },
  ];

  // Check if series next item exists
  const nextWorksheetInSeries =
    providedNextInSeries ||
    (worksheet.series?.nextSlug
      ? relatedWorksheets.find((w) => w.slug === worksheet.series?.nextSlug)
      : null);

  return (
    <div className="pb-24">
      {/* Breadcrumb Bar */}
      <div className="bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={breadcrumbItems} />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-12">
        {/* MOBILE ONLY badges + shared H1 (one per page) + mobile CTA */}
        <div className="space-y-3.5 mb-6">
          {/* Badges strip (mobile); desktop badges stay in the sidebar */}
          <div className="flex flex-wrap items-center gap-2 lg:hidden">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#F0F7F7] text-[#2E6B6B] border border-[#d0e3e3]">
              {worksheet.subjectName}
            </span>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700">
              {worksheet.ages}
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700">
              <Layers className="w-3 h-3 text-slate-500" />
              <span>
                {worksheet.pages} {worksheet.pages > 1 ? 'Pages' : 'Page'}
              </span>
            </span>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200/80">
              US Letter &amp; A4
            </span>
            {hasColor && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200/80">
                Color &amp; B&amp;W
              </span>
            )}
          </div>

          {/* Single H1 for all breakpoints */}
          <h1 className="text-2xl lg:text-3xl font-extrabold text-slate-900 tracking-tight font-heading leading-tight">
            {title}
          </h1>
          <p className="text-xs sm:text-sm lg:text-base text-slate-600 leading-relaxed font-normal lg:max-w-3xl">
            {quickSummary || description}
          </p>
          <p className="text-xs font-semibold text-slate-500 flex flex-wrap items-center gap-1.5">
            <span>
              Prepared by <span className="text-[#2E6B6B] font-bold">{author?.name || 'KinderESL Teaching Team'}</span>
            </span>
            <PublishedDateBadge
              publishedAt={worksheet.publishedAt}
              updatedAt={worksheet.updatedAt || worksheet.dateModified}
              fallbackDate={worksheet.datePublished}
            />
          </p>

          {/* Mobile Download CTA Button */}
          <div className="pt-1 lg:hidden space-y-2.5">
            {hasColor && (
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 border border-slate-200 text-xs">
                <button
                  type="button"
                  onClick={() => setColorMode('color')}
                  className={`py-2 px-3 rounded-lg font-bold transition-colors ${
                    colorMode === 'color'
                      ? 'bg-white text-[#2E6B6B] shadow-2xs border border-slate-200/80'
                      : 'text-slate-600'
                  }`}
                >
                  Full Color
                </button>
                <button
                  type="button"
                  onClick={() => setColorMode('bw')}
                  className={`py-2 px-3 rounded-lg font-bold transition-colors ${
                    colorMode === 'bw'
                      ? 'bg-white text-[#2E6B6B] shadow-2xs border border-slate-200/80'
                      : 'text-slate-600'
                  }`}
                >
                  Black &amp; White
                </button>
              </div>
            )}

            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 border border-slate-200 text-xs">
              <button
                type="button"
                onClick={() => setPaperSize('letter')}
                className={`py-2 px-3 rounded-lg font-bold transition-colors ${
                  paperSize === 'letter'
                    ? 'bg-white text-[#2E6B6B] shadow-2xs border border-slate-200/80'
                    : 'text-slate-600'
                }`}
              >
                US Letter (8.5×11&quot;)
              </button>
              <button
                type="button"
                onClick={() => setPaperSize('a4')}
                className={`py-2 px-3 rounded-lg font-bold transition-colors ${
                  paperSize === 'a4'
                    ? 'bg-white text-[#2E6B6B] shadow-2xs border border-slate-200/80'
                    : 'text-slate-600'
                }`}
              >
                A4 (210×297mm)
              </button>
            </div>

            {hasColor ? (
              <div className="grid grid-cols-2 gap-2">
                <button
                  id="mobile-download-color-btn"
                  type="button"
                  onClick={() => startDirectDownload('color', 'page')}
                  className="flex items-center justify-center gap-1.5 py-3 px-3 rounded-xl text-white font-bold text-xs sm:text-sm bg-[#2E6B6B] hover:bg-[#235353] active:scale-[0.99] transition-all shadow-sm"
                >
                  <FileDown className="w-4 h-4 shrink-0" />
                  <span>Download Color PDF</span>
                </button>
                <button
                  id="mobile-download-bw-btn"
                  type="button"
                  onClick={() => startDirectDownload('bw', 'page')}
                  className="flex items-center justify-center gap-1.5 py-3 px-3 rounded-xl text-[#2E6B6B] font-bold text-xs sm:text-sm bg-[#F0F7F7] hover:bg-[#e1efef] border border-[#2E6B6B]/40 active:scale-[0.99] transition-all shadow-xs"
                >
                  <FileDown className="w-4 h-4 shrink-0" />
                  <span>Download B&amp;W PDF</span>
                </button>
              </div>
            ) : (
              <button
                id="mobile-download-btn"
                type="button"
                onClick={() => startDirectDownload('bw', 'page')}
                className="w-full flex items-center justify-center gap-2.5 py-3.5 px-6 rounded-xl text-white font-bold text-base bg-[#2E6B6B] hover:bg-[#235353] active:scale-[0.99] transition-all shadow-sm"
              >
                <FileDown className="w-5 h-5" />
                <span>{downloadCtaLabel}</span>
                <span className="text-xs font-normal opacity-80">({activeFileSize})</span>
              </button>
            )}
            <div className="pt-1 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 font-medium">
              <span className="inline-flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>Free · No registration required</span>
              </span>
              <button
                type="button"
                onClick={() => setDownloadModalOpen(true)}
                className="font-bold text-[#2E6B6B] hover:underline"
              >
                More options (A4, Audio QR)
              </button>
            </div>
          </div>
        </div>

        {/* Desktop 2-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column: 58% (7 cols) - Preview & Page Thumbnails */}
          <div className="lg:col-span-7 space-y-4">
            {/* Primary Large Preview Card */}
            <div
              role="button"
              tabIndex={0}
              onClick={() => setLightboxOpen(true)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setLightboxOpen(true);
                }
              }}
              aria-label={`Enlarge preview of ${title}`}
              className="relative group bg-slate-50/80 rounded-2xl border border-slate-200 hover:border-[#2E6B6B] overflow-hidden shadow-xs flex items-center justify-center p-3 sm:p-8 cursor-zoom-in transition-colors"
            >
              <div className="relative w-full aspect-[1224/1584] max-w-[560px] mx-auto shadow-md rounded-lg overflow-hidden bg-white">
                <Image
                  src={activePreviewImages[safeSelectedImage] || activePreviewImages[0]}
                  alt={`${title} - Preview Page ${safeSelectedImage + 1}`}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 560px"
                  className="object-contain"
                />

                {/* Floating Pinterest hover button on desktop */}
                <a
                  href={pinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="absolute top-4 right-4 z-20 hidden group-hover:inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#E60023] hover:bg-[#b8001c] text-white text-xs font-bold rounded-full shadow-lg transition-transform hover:scale-105"
                  title="Save to Pinterest"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Pin</span>
                </a>

                {/* Bottom-right click to enlarge pill */}
                <span className="absolute bottom-3 right-3 z-20 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-900/75 text-white text-[11px] font-semibold backdrop-blur-xs shadow-sm group-hover:bg-[#2E6B6B] transition-colors">
                  <ZoomIn className="w-3 h-3" />
                  <span>Click to enlarge</span>
                </span>
              </div>
            </div>

            {/* Thumbnail switcher if multi-page */}
            {activePreviewImages.length > 1 && (
              <div className="flex items-center gap-3 pt-2">
                <span className="text-xs text-slate-500 font-medium">Pages:</span>
                <div className="flex gap-2.5">
                  {activePreviewImages.map((img, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedImage(idx)}
                      className={`relative w-14 h-18 rounded-md overflow-hidden border-2 transition-all ${
                        safeSelectedImage === idx
                          ? 'border-[#2E6B6B] shadow-xs scale-105'
                          : 'border-slate-200 hover:border-slate-300 opacity-70 hover:opacity-100'
                      }`}
                      aria-label={`View page ${idx + 1}`}
                    >
                      <Image
                        src={img}
                        alt={`Thumbnail page ${idx + 1}`}
                        fill
                        className="object-cover"
                      />
                      <span className="absolute bottom-0 inset-x-0 bg-slate-900/70 text-white text-[9px] text-center font-bold py-0.5">
                        P.{idx + 1}
                      </span>
                    </button>
                  ))}
                </div>
                <span className="text-xs text-slate-400 ml-auto hidden sm:inline">
                  Click thumbnail to switch preview
                </span>
              </div>
            )}

            {/* If 2 pages, display second page below on desktop for complete visual review */}
            {activePreviewImages.length > 1 && (
              <div className="hidden lg:block pt-6">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                  Page 2 Full Preview
                </h3>
                <div className="relative w-full aspect-[1224/1584] max-w-[560px] mx-auto shadow-sm border border-slate-200 rounded-xl overflow-hidden bg-white p-4">
                  <Image
                    src={activePreviewImages[1]}
                    alt={`${title} - Page 2`}
                    fill
                    sizes="560px"
                    className="object-contain p-2"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Right Column: 42% (5 cols) - Sticky Meta & Action Sidebar (Desktop view) */}
          <div className="hidden lg:block lg:col-span-5 lg:sticky lg:top-24 space-y-6">
            <div>
              {/* Badges strip */}
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#F0F7F7] text-[#2E6B6B] border border-[#d0e3e3]">
                  {worksheet.subjectName}
                </span>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700">
                  {worksheet.ages}
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700">
                  <Layers className="w-3 h-3 text-slate-500" />
                  <span>
                    {worksheet.pages} {worksheet.pages > 1 ? 'Pages' : 'Page'}
                  </span>
                </span>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200/80">
                  US Letter &amp; A4
                </span>
                {hasColor && (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200/80">
                    Color &amp; B&amp;W
                  </span>
                )}
              </div>

              {/* Title lives in the shared H1 above the grid; avoid a second H1 */}
            </div>

            {/* CTA Action Box */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3.5">
              {hasColor && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500">
                    <span>Print version</span>
                    <span>
                      {colorMode === 'color' ? 'Full Color' : 'Black & White (Ink-Saver)'}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 border border-slate-200 text-xs">
                    <button
                      type="button"
                      onClick={() => setColorMode('color')}
                      className={`py-2 px-3 rounded-lg font-bold transition-colors ${
                        colorMode === 'color'
                          ? 'bg-white text-[#2E6B6B] shadow-2xs border border-slate-200/80'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Full Color
                    </button>
                    <button
                      type="button"
                      onClick={() => setColorMode('bw')}
                      className={`py-2 px-3 rounded-lg font-bold transition-colors ${
                        colorMode === 'bw'
                          ? 'bg-white text-[#2E6B6B] shadow-2xs border border-slate-200/80'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Black &amp; White
                    </button>
                  </div>
                </div>
              )}

              {/* Paper Size Toggle */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500">
                  <span>Paper format</span>
                  <span>{paperSize === 'a4' ? 'Europe / Global' : 'US / North America'}</span>
                </div>
                <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 border border-slate-200 text-xs">
                  <button
                    type="button"
                    onClick={() => setPaperSize('letter')}
                    className={`py-2 px-3 rounded-lg font-bold transition-colors ${
                      paperSize === 'letter'
                        ? 'bg-white text-[#2E6B6B] shadow-2xs border border-slate-200/80'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    US Letter (8.5×11&quot;)
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaperSize('a4')}
                    className={`py-2 px-3 rounded-lg font-bold transition-colors ${
                      paperSize === 'a4'
                        ? 'bg-white text-[#2E6B6B] shadow-2xs border border-slate-200/80'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    A4 (210×297mm)
                  </button>
                </div>
              </div>

              {/* Primary One-Click Download CTA Buttons */}
              {hasColor ? (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    id="desktop-download-color-btn"
                    type="button"
                    onClick={() => startDirectDownload('color', 'page')}
                    className="flex items-center justify-center gap-1.5 py-3.5 px-3 rounded-xl text-white font-bold text-xs xl:text-sm bg-[#2E6B6B] hover:bg-[#235353] active:scale-[0.99] transition-all shadow-sm"
                  >
                    <FileDown className="w-4 h-4 shrink-0" />
                    <span>Download Color PDF</span>
                  </button>
                  <button
                    id="desktop-download-bw-btn"
                    type="button"
                    onClick={() => startDirectDownload('bw', 'page')}
                    className="flex items-center justify-center gap-1.5 py-3.5 px-3 rounded-xl text-[#2E6B6B] font-bold text-xs xl:text-sm bg-[#F0F7F7] hover:bg-[#e1efef] border border-[#2E6B6B]/40 active:scale-[0.99] transition-all shadow-xs"
                  >
                    <FileDown className="w-4 h-4 shrink-0" />
                    <span>Download B&amp;W PDF</span>
                  </button>
                </div>
              ) : (
                <button
                  id="desktop-download-btn"
                  type="button"
                  onClick={() => startDirectDownload('bw', 'page')}
                  className="w-full flex items-center justify-center gap-2.5 py-3.5 px-6 rounded-xl text-white font-bold text-base bg-[#2E6B6B] hover:bg-[#235353] active:scale-[0.99] transition-all shadow-sm"
                >
                  <FileDown className="w-5 h-5" />
                  <span>{downloadCtaLabel}</span>
                  <span className="text-xs font-normal opacity-80">({activeFileSize})</span>
                </button>
              )}

              <div className="flex items-center justify-between text-[11px] text-slate-500">
                <span>1-click instant PDF ({paperSize === 'a4' ? 'A4' : 'US Letter'})</span>
                <button
                  type="button"
                  onClick={() => setDownloadModalOpen(true)}
                  className="font-bold text-[#2E6B6B] hover:underline"
                >
                  More options (A4, Audio QR)
                </button>
              </div>

              {/* Secondary Buttons: Print, Save to Pack & Pinterest */}
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handlePrint}
                  className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 active:scale-[0.98] transition-all"
                >
                  <Printer className="w-4 h-4 text-slate-600" />
                  <span>Print</span>
                </button>

                <a
                  href={pinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-[#E60023] hover:bg-[#c9001f] active:scale-[0.98] transition-all"
                >
                  <Share2 className="w-4 h-4" />
                  <span>Save to Pinterest</span>
                </a>
              </div>

              <button
                type="button"
                onClick={() => toggleItem(worksheet)}
                className={`w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-bold transition-all border ${
                  inPack
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : 'bg-[#F0F7F7]/80 hover:bg-[#e1efef] text-[#2E6B6B] border-[#d0e3e3]'
                }`}
              >
                {inPack ? <Check className="w-4 h-4" /> : <FolderHeart className="w-4 h-4" />}
                <span>{inPack ? 'Saved in My Lesson Pack' : 'Add to My Lesson Pack'}</span>
              </button>

              {/* Quick Share: Copy Link & WhatsApp */}
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 transition-colors"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span className="text-emerald-700">Link Copied!</span>
                    </>
                  ) : (
                    <>
                      <Link2 className="w-3.5 h-3.5 text-slate-500" />
                      <span>Copy Link</span>
                    </>
                  )}
                </button>

                <a
                  href={whatsappShareUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackEvent('worksheet_share', {
                      method: 'whatsapp',
                      slug: worksheet.slug,
                    })
                  }
                  className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5 text-emerald-700" />
                  <span>WhatsApp</span>
                </a>
              </div>

              {/* Trust line */}
              <div className="pt-2 border-t border-slate-100 flex items-center justify-center gap-1.5 text-xs text-slate-500 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>Free for home &amp; classroom use · No registration required</span>
              </div>
            </div>

            {/* Contextual "Teach This Next" Bridge (above/near fold in right column) */}
            <div className="bg-white border border-slate-200/90 rounded-2xl p-4 space-y-2.5 shadow-2xs">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                Pair with interactive activities
              </p>
              <div className="space-y-1.5">
                <Link
                  href={relatedGames[0] ? relatedGames[0].href : '/games'}
                  className="group flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-amber-50/70 hover:bg-amber-100/80 border border-amber-200/70 text-xs font-bold text-slate-800 transition-colors"
                >
                  <span className="flex items-center gap-2 truncate">
                    <Gamepad2 className="w-4 h-4 text-amber-600 shrink-0" />
                    <span className="truncate">
                      {relatedGames[0]
                        ? `Play ${relatedGames[0].title}`
                        : 'Play Ad-Free Smartboard Games'}
                    </span>
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-amber-700 shrink-0 group-hover:translate-x-0.5 transition-transform" />
                </Link>

                <Link
                  href={
                    insights?.useInYourWeek?.matchingListen
                      ? `/listen/${insights.useInYourWeek.matchingListen.slug}`
                      : '/listen'
                  }
                  className="group flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#F0F7F7] hover:bg-[#e1efef] border border-[#d0e3e3] text-xs font-bold text-slate-800 transition-colors"
                >
                  <span className="flex items-center gap-2 truncate">
                    <Volume2 className="w-4 h-4 text-[#2E6B6B] shrink-0" />
                    <span className="truncate">
                      {insights?.useInYourWeek?.matchingListen
                        ? `Listen & Learn: ${insights.useInYourWeek.matchingListen.title}`
                        : 'Listen & Learn Audio Boards'}
                    </span>
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#2E6B6B] shrink-0 group-hover:translate-x-0.5 transition-transform" />
                </Link>

                <Link
                  href={relatedTools[0] ? relatedTools[0].href : '/tools'}
                  className="group flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-emerald-50/70 hover:bg-emerald-100/80 border border-emerald-200/70 text-xs font-bold text-slate-800 transition-colors"
                >
                  <span className="flex items-center gap-2 truncate">
                    <Wand2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span className="truncate">
                      {relatedTools[0]
                        ? `Make your own: ${relatedTools[0].title}`
                        : 'Create Custom PDFs (Tools)'}
                    </span>
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-emerald-700 shrink-0 group-hover:translate-x-0.5 transition-transform" />
                </Link>
              </div>
            </div>

            {/* What's Inside Checklist Box */}
            {whatsInside && whatsInside.length > 0 && (
              <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-5 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
                  <Bookmark className="w-3.5 h-3.5 text-[#2E6B6B]" />
                  <span>What&apos;s inside</span>
                </h3>
                <ul className="space-y-2 text-xs sm:text-sm text-slate-700">
                  {whatsInside.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#2E6B6B] mt-2 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Ad Slot 2: Desktop Sidebar Slot */}
            <AdUnit slotType="sidebar" className="my-2!" />
          </div>
        </div>

        {/* Below the Fold: Single Column Container (Max-W 760px) */}
        <div className="max-w-[760px] mx-auto mt-12 lg:mt-24 space-y-10 sm:space-y-12">
          {/* Section: How to use it / Teacher Notes */}
          <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs space-y-6">
            <div className="border-b border-slate-100 pb-4">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 font-heading">
                How to use this worksheet
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Pedagogical guidance and classroom delivery recommendations for early childhood educators.
              </p>
            </div>

            {/* Learning Goal */}
            <div className="flex items-start gap-3 p-4 rounded-xl bg-[#F0F7F7] border border-[#d0e3e3]">
              <Target className="w-5 h-5 text-[#2E6B6B] shrink-0 mt-0.5" />
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#2E6B6B] mb-1">
                  Learning Goal
                </h3>
                <p className="text-sm text-slate-800 font-medium">
                  {teacherNote.learningGoal}
                </p>
              </div>
            </div>

            {/* 1-2-3 Delivery Steps */}
            {teacherNote.steps && teacherNote.steps.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-slate-900">
                  Recommended Steps (1-2-3)
                </h3>
                <ol className="space-y-2.5">
                  {teacherNote.steps.map((step, idx) => (
                    <li key={idx} className="flex items-start gap-3 text-sm text-slate-700">
                      <span className="w-6 h-6 rounded-full bg-slate-100 text-[#2E6B6B] font-bold text-xs flex items-center justify-center shrink-0 mt-0.5 border border-slate-200">
                        {idx + 1}
                      </span>
                      <span className="leading-relaxed">{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {/* Teaching Tip */}
            <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200/80 flex items-start gap-3">
              <Lightbulb className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-amber-800 mb-1 flex items-center gap-1">
                  <span>Teacher Tip</span>
                </h4>
                <p className="text-xs sm:text-sm text-amber-950 leading-relaxed">
                  {teacherNote.teachingTip}
                </p>
              </div>
            </div>

            {/* Extension Activity */}
            <div className="pt-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Extension Activity
              </h4>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-100">
                {teacherNote.extensionActivity}
              </p>
            </div>

            <div className="pt-2 border-t border-slate-100 flex justify-end">
              <FeedbackTrigger
                pageContext={`Worksheet: ${title}`}
                label="Share feedback on this worksheet"
              />
            </div>
          </section>

          {insights && (
            <div className="space-y-8">
              {/* Skills This Worksheet Builds */}
              <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs space-y-4">
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 font-heading">
                  Skills This Worksheet Builds
                </h2>
                <ul className="space-y-3 text-xs sm:text-sm text-slate-700 leading-relaxed">
                  {insights.skillsBuilt.map((skill, idx) => (
                    <li key={idx} className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                      <strong className="text-slate-900">{skill.label}:</strong>{' '}
                      <span>{skill.detail}</span>
                    </li>
                  ))}
                </ul>
              </section>

              {/* Before You Print */}
              <section className="bg-[#FAF8F3] border border-[#e5dec9] rounded-2xl p-6 sm:p-8 space-y-4">
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 font-heading">
                  Before You Print
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm text-slate-700 leading-relaxed">
                  <div className="space-y-2">
                    <p><strong>Paper &amp; Pages:</strong> {insights.beforeYouPrint.paperSummary}</p>
                    <p><strong>Color Options:</strong> {insights.beforeYouPrint.colorSummary}</p>
                    <p><strong>Prep Time:</strong> {insights.beforeYouPrint.prepTime}</p>
                    <p><strong>Classroom Copies:</strong> {insights.beforeYouPrint.copiesTip}</p>
                  </div>
                  <div className="p-4 rounded-xl bg-white border border-[#e5dec9] space-y-2">
                    <p className="font-bold text-slate-900">Materials Checklist</p>
                    <ul className="list-disc pl-4 space-y-1 text-xs text-slate-700">
                      {insights.beforeYouPrint.materials.map((mat, i) => (
                        <li key={i}>{mat}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </section>

              {/* Differentiation by Age Band */}
              <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs space-y-4">
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 font-heading">
                  Differentiation by Age Band ({worksheet.eslLevel})
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm text-slate-700 leading-relaxed">
                  {insights.differentiationByAge.map((item) => (
                    <div key={item.ageLabel} className="p-4 rounded-xl bg-[#F0F7F7]/60 border border-[#d0e3e3]">
                      <p className="font-bold text-[#2E6B6B] mb-1">{item.ageLabel}</p>
                      <p>{item.note}</p>
                    </div>
                  ))}
                </div>
              </section>

              {/* Use It in Your Week */}
              <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs space-y-4">
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 font-heading">
                  Use It in Your Week
                </h2>
                <ol className="space-y-2.5 text-xs sm:text-sm text-slate-700 leading-relaxed list-decimal pl-5">
                  {insights.useInYourWeek.ideas.map((idea, idx) => (
                    <li key={idx}>{idea}</li>
                  ))}
                </ol>
                <div className="flex flex-wrap gap-3 pt-2">
                  {insights.useInYourWeek.matchingGuide && (
                    <Link
                      href={`/guides/${insights.useInYourWeek.matchingGuide.slug}`}
                      className="text-xs font-bold text-[#2E6B6B] hover:underline"
                    >
                      Guide: {insights.useInYourWeek.matchingGuide.title} →
                    </Link>
                  )}
                  {insights.useInYourWeek.matchingListen && (
                    <Link
                      href={`/listen/${insights.useInYourWeek.matchingListen.slug}`}
                      className="text-xs font-bold text-[#2E6B6B] hover:underline"
                    >
                      Audio Board: {insights.useInYourWeek.matchingListen.title} ({insights.useInYourWeek.matchingListen.wordCount} matching words) →
                    </Link>
                  )}
                </div>
              </section>
            </div>
          )}

          {/* Ad Slot 1 (Item 6: AdUnit handles self-contained rendering; no empty wrapper) */}
          <AdUnit slotType="in-content" />

          {/* English Words in this Worksheet (Item 6: only shown if >= 3 words) */}
          {worksheet.vocabulary && worksheet.vocabulary.length >= 3 && (
            <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900 font-heading">
                    English words in this worksheet
                  </h3>
                  <p className="text-xs text-slate-500">
                    Click any word to find matching worksheets
                  </p>
                </div>
                <span className="text-xs font-semibold text-slate-500 shrink-0">
                  {worksheet.vocabulary.length} words
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {worksheet.vocabulary.map((vocab, idx) => {
                  const searchTerm =
                    vocab.replace(/\s*\([^)]*\)/g, '').trim() || vocab.trim();
                  return (
                    <Link
                      key={idx}
                      href={`/worksheets?q=${encodeURIComponent(searchTerm)}`}
                      rel="nofollow"
                      title={`Find worksheets with "${searchTerm}"`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 text-slate-800 border border-slate-200 hover:bg-[#F0F7F7] hover:text-[#2E6B6B] hover:border-[#2E6B6B] transition-colors"
                    >
                      <span>{vocab}</span>
                      <Search className="w-3 h-3 opacity-50" />
                    </Link>
                  );
                })}
              </div>
            </section>
          )}

          {/* Next in Series Section (Item 6: only shown if valid next worksheet exists) */}
          {nextWorksheetInSeries && (
            <div className="p-5 rounded-2xl bg-gradient-to-r from-[#F0F7F7] to-white border border-[#d0e3e3] flex items-center justify-between gap-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#2E6B6B]">
                  Continue with the Next Letter
                </span>
                <h4 className="text-base font-bold text-slate-900 mt-0.5">
                  {nextWorksheetInSeries.title}
                </h4>
              </div>
              <Link
                href={`/worksheets/${nextWorksheetInSeries.slug}`}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#2E6B6B] hover:underline shrink-0"
              >
                <span>Next Printable</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}

          {/* Context-Matched Free PDF Makers */}
          {relatedTools.length > 0 && (
            <section className="p-5 sm:p-6 rounded-2xl bg-[#F0F7F7]/80 border border-[#d0e3e3] space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="space-y-0.5">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#2E6B6B]">
                    <Wand2 className="w-3.5 h-3.5 text-[#F2B544]" />
                    <span>Companion PDF Makers</span>
                  </span>
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 font-heading">
                    Make Matching Custom PDFs Free
                  </h3>
                  <p className="text-xs text-slate-600">
                    Turn this topic into custom flashcards, bingo boards, or extra tracing sheets.
                  </p>
                </div>
                <Link
                  href="/tools"
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#2E6B6B] hover:underline shrink-0"
                >
                  <span>All {TOOL_COUNT} Tools</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {relatedTools.map((tool) => (
                  <Link
                    key={tool.href}
                    href={tool.href}
                    rel={tool.href.includes('?') ? 'nofollow' : undefined}
                    className="group p-4 rounded-xl bg-white border border-[#d0e3e3] hover:border-[#2E6B6B] hover:shadow-sm transition-all flex flex-col justify-between gap-2.5"
                  >
                    <div className="space-y-1">
                      <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#F0F7F7] text-[#2E6B6B]">
                        {tool.badge}
                      </span>
                      <h4 className="text-sm font-bold text-slate-900 group-hover:text-[#2E6B6B] transition-colors">
                        {tool.title}
                      </h4>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {tool.subtitle}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#2E6B6B]">
                      <span>Create PDF</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Context-Matched Ad-Free Smartboard Games */}
          {relatedGames.length > 0 && (
            <section className="p-5 sm:p-6 rounded-2xl bg-slate-900 text-white border border-slate-800 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="space-y-0.5">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-300">
                    <Monitor className="w-3.5 h-3.5" />
                    <span>Interactive Smartboard Games · 100% Ad-Free</span>
                  </span>
                  <h3 className="text-base sm:text-lg font-bold text-white font-heading">
                    Pair This Worksheet With a Live Classroom Game
                  </h3>
                  <p className="text-xs text-slate-300">
                    Launch full-screen 16:9 games on your smartboard or projector before handing out the printable.
                  </p>
                </div>
                <Link
                  href="/games"
                  className="inline-flex items-center gap-1 text-xs font-bold text-amber-300 hover:underline shrink-0"
                >
                  <span>All Smartboard Games</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {relatedGames.map((game) => (
                  <Link
                    key={game.href}
                    href={game.href}
                    className="group p-4 rounded-xl bg-slate-800/90 border border-slate-700 hover:border-amber-400 hover:bg-slate-800 transition-all flex flex-col justify-between gap-2.5"
                  >
                    <div className="space-y-1">
                      <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-400/15 text-amber-300 border border-amber-400/30">
                        {game.badge}
                      </span>
                      <h4 className="text-sm font-bold text-white group-hover:text-amber-300 transition-colors">
                        {game.title}
                      </h4>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        {game.subtitle}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400">
                      <Play className="w-3 h-3 fill-emerald-400" />
                      <span>Play on Smartboard</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Frequently Asked Questions */}
          {(insights?.enrichedFaqs || faqs) && (insights?.enrichedFaqs || faqs).length > 0 && (
            <section className="space-y-4">
              <FAQAccordion
                items={insights?.enrichedFaqs || faqs}
                title="Frequently Asked Questions"
              />
            </section>
          )}

          {/* Compact Author Box */}
          <AuthorBox isCompact={true} author={author} />

          {/* Weekly Theme Pack Lead Magnet */}
          <NewsletterBox source="worksheet-detail" compact />

          {/* Related Worksheets Section (capped at 4 items) */}
          {relatedWorksheets && relatedWorksheets.length > 0 && (
            <section className="space-y-6 pt-6 border-t border-slate-200">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-slate-900 font-heading">
                    Related Worksheets
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Explore more classroom-ready printables for this age group and subject.
                  </p>
                </div>
                <Link
                  href="/worksheets"
                  className="text-xs font-bold text-[#2E6B6B] hover:underline"
                >
                  View all →
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {relatedWorksheets.slice(0, 4).map((rel) => (
                  <WorksheetCard key={rel.slug} worksheet={rel} />
                ))}
              </div>
            </section>
          )}
        </div>
      </div>

      {/* Mobile Scroll-Activated Sticky Bottom Download Bar */}
      {showStickyBar && (
        <div className="lg:hidden fixed bottom-0 inset-x-0 bg-white/95 backdrop-blur-md border-t border-slate-200 p-3 z-50 shadow-2xl flex items-center justify-between gap-3 animate-in slide-in-from-bottom duration-200">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-slate-900 truncate">{title}</p>
            <p className="text-[10px] text-slate-500">
              {worksheet.pages}p · Free {paperSize === 'a4' ? 'A4' : 'US Letter'}
              {hasColor ? (effectiveColor ? ' Color' : ' B&W') : ''} PDF
            </p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {hasColor ? (
              <>
                <button
                  type="button"
                  onClick={() => startDirectDownload('color', 'sticky')}
                  className="inline-flex items-center gap-1 px-3 py-2 bg-[#2E6B6B] hover:bg-[#235353] text-white text-xs font-bold rounded-lg shrink-0 shadow-xs"
                >
                  <FileDown className="w-3.5 h-3.5" />
                  <span>Color PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => startDirectDownload('bw', 'sticky')}
                  className="inline-flex items-center gap-1 px-3 py-2 bg-[#F0F7F7] hover:bg-[#e1efef] text-[#2E6B6B] border border-[#2E6B6B]/40 text-xs font-bold rounded-lg shrink-0 shadow-xs"
                >
                  <FileDown className="w-3.5 h-3.5" />
                  <span>B&amp;W PDF</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => startDirectDownload('bw', 'sticky')}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#2E6B6B] hover:bg-[#235353] text-white text-xs font-bold rounded-lg shrink-0 shadow-xs"
              >
                <FileDown className="w-4 h-4" />
                <span>{paperSize === 'a4' ? 'Download A4' : 'Download PDF'}</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* One-click Download Toast */}
      {downloadToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-40 max-w-sm bg-slate-900 text-white rounded-2xl shadow-2xl border border-slate-700 px-4 py-3 flex items-start gap-3"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <div className="space-y-1.5 min-w-0 flex-1">
            <p className="text-xs font-bold">
              Downloading {downloadToast.variant === 'color' ? 'Color' : 'B&W'}{' '}
              {downloadToast.paper === 'a4' ? 'A4' : 'US Letter'} PDF…
            </p>
            <div className="flex flex-wrap items-center gap-3 text-[11px]">
              <button
                type="button"
                onClick={() => startDirectDownload(downloadToast.variant, 'modal_retry')}
                className="font-bold text-teal-300 hover:text-teal-200 underline"
              >
                Download again
              </button>
              <button
                type="button"
                onClick={() => {
                  setDownloadToast(null);
                  setDownloadModalOpen(true);
                }}
                className="font-bold text-slate-300 hover:text-white underline"
              >
                More options (A4, Audio QR)
              </button>
            </div>
            <div className="pt-1.5 mt-1 border-t border-slate-700/80 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px]">
              <span className="text-slate-400">Next for your lesson:</span>
              <Link
                href={relatedGames[0] ? relatedGames[0].href : '/games'}
                className="inline-flex items-center gap-1 font-bold text-amber-300 hover:text-amber-200"
              >
                <Gamepad2 className="w-3 h-3" />
                <span>{relatedGames[0] ? relatedGames[0].title : 'Smartboard Games'} →</span>
              </Link>
              {insights?.useInYourWeek?.matchingListen ? (
                <Link
                  href={`/listen/${insights.useInYourWeek.matchingListen.slug}`}
                  className="inline-flex items-center gap-1 font-bold text-teal-300 hover:text-teal-200"
                >
                  <Volume2 className="w-3 h-3" />
                  <span>Audio Board →</span>
                </Link>
              ) : (
                <Link
                  href={relatedTools[0] ? relatedTools[0].href : '/tools'}
                  className="inline-flex items-center gap-1 font-bold text-emerald-300 hover:text-emerald-200"
                >
                  <Wand2 className="w-3 h-3" />
                  <span>{relatedTools[0] ? relatedTools[0].title : 'Teaching Tools'} →</span>
                </Link>
              )}
            </div>
            <div className="pt-1.5 mt-1 border-t border-slate-700/80 flex items-center justify-between text-[11px]">
              <button
                type="button"
                onClick={() => {
                  setDownloadToast(null);
                  openFeedback({ pageContext: `Worksheet: ${title}` });
                }}
                className="text-slate-300 hover:text-white underline font-medium text-left"
              >
                Missing a topic or have an idea? Tell us →
              </button>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setDownloadToast(null)}
            aria-label="Dismiss download notification"
            className="text-slate-400 hover:text-white p-0.5"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Options / Retry Modal */}
      <PreDownloadModal
        isOpen={downloadModalOpen}
        onClose={() => setDownloadModalOpen(false)}
        worksheet={worksheet}
        relatedWorksheets={relatedWorksheets}
        paperSize={paperSize}
        onPaperSizeChange={setPaperSize}
        colorMode={colorMode}
        onColorModeChange={setColorMode}
      />

      {/* Fullscreen Preview Zoom Lightbox */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/90 backdrop-blur-xs flex flex-col items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`${title} full-size preview`}
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className="w-full max-w-4xl flex items-center justify-between text-white pb-3 px-1 gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="min-w-0">
              <p className="text-sm font-bold truncate">{title}</p>
              <p className="text-xs text-slate-300">
                Page {safeSelectedImage + 1} of {activePreviewImages.length}
                {hasColor ? ` · ${effectiveColor ? 'Full Color' : 'Black & White'}` : ''} · US Letter &amp; A4 PDF
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {hasColor && (
                <div className="inline-flex rounded-lg bg-white/10 p-0.5 text-[11px] font-bold">
                  <button
                    type="button"
                    onClick={() => setColorMode('color')}
                    className={`px-2.5 py-1.5 rounded-md transition-colors ${
                      colorMode === 'color' ? 'bg-[#2E6B6B] text-white' : 'text-slate-200 hover:text-white'
                    }`}
                  >
                    Color
                  </button>
                  <button
                    type="button"
                    onClick={() => setColorMode('bw')}
                    className={`px-2.5 py-1.5 rounded-md transition-colors ${
                      colorMode === 'bw' ? 'bg-[#2E6B6B] text-white' : 'text-slate-200 hover:text-white'
                    }`}
                  >
                    B&amp;W
                  </button>
                </div>
              )}
              <button
                type="button"
                onClick={() => {
                  setLightboxOpen(false);
                  startDirectDownload(effectiveColor ? 'color' : 'bw', 'page');
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#2E6B6B] hover:bg-[#235353] text-white text-xs font-bold transition-colors"
              >
                <FileDown className="w-3.5 h-3.5" />
                <span>Download PDF</span>
              </button>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="Close preview"
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div
            className="relative flex items-center justify-center w-full max-w-4xl"
            onClick={(e) => e.stopPropagation()}
          >
            {activePreviewImages.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  setSelectedImage(
                    (i) =>
                      (i - 1 + activePreviewImages.length) %
                      activePreviewImages.length
                  )
                }
                aria-label="Previous preview page"
                className="absolute left-2 sm:left-4 z-10 p-2.5 rounded-full bg-slate-900/80 hover:bg-[#2E6B6B] text-white border border-white/20 shadow-lg transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}

            <img
              src={activePreviewImages[safeSelectedImage] || activePreviewImages[0]}
              alt={`${title} - Full Size Page ${safeSelectedImage + 1}`}
              className="max-h-[82vh] w-auto max-w-full rounded-xl bg-white shadow-2xl object-contain"
            />

            {activePreviewImages.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  setSelectedImage((i) => (i + 1) % activePreviewImages.length)
                }
                aria-label="Next preview page"
                className="absolute right-2 sm:right-4 z-10 p-2.5 rounded-full bg-slate-900/80 hover:bg-[#2E6B6B] text-white border border-white/20 shadow-lg transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
