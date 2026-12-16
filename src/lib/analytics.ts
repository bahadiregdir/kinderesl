declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

const TOOL_EVENT_TO_SLUG: Record<string, string> = {
  name_tracing_pdf_download: 'name-tracing',
  name_tracing_pdf_print: 'name-tracing',
  letter_tracing_pdf_download: 'letter-tracing',
  letter_tracing_pdf_print: 'letter-tracing',
  number_tracing_pdf_download: 'number-tracing',
  number_tracing_pdf_print: 'number-tracing',
  handwriting_maker_pdf_download: 'handwriting-maker',
  handwriting_maker_pdf_print: 'handwriting-maker',
  flashcard_maker_pdf_download: 'flashcard-maker',
  flashcard_maker_pdf_print: 'flashcard-maker',
  i_spy_pdf_download: 'i-spy-maker',
  i_spy_pdf_print: 'i-spy-maker',
  matching_maker_pdf_download: 'matching-maker',
  matching_maker_pdf_print: 'matching-maker',
  word_search_pdf_download: 'word-search-maker',
  word_search_pdf_print: 'word-search-maker',
  clip_cards_pdf_download: 'clip-cards-maker',
  clip_cards_pdf_print: 'clip-cards-maker',
  bingo_pdf_download: 'bingo-maker',
  bingo_pdf_print: 'bingo-maker',
  pattern_pdf_download: 'pattern-maker',
  pattern_pdf_print: 'pattern-maker',
  mini_book_pdf_download: 'mini-book-maker',
  mini_book_pdf_print: 'mini-book-maker',
  domino_pdf_download: 'domino-maker',
  domino_pdf_print: 'domino-maker',
  sound_boxes_pdf_download: 'sound-boxes-maker',
  sound_boxes_pdf_print: 'sound-boxes-maker',
  roll_and_graph_pdf_download: 'roll-and-graph-maker',
  roll_and_graph_pdf_print: 'roll-and-graph-maker',
  sight_word_pdf_download: 'sight-word-maker',
  sight_word_pdf_print: 'sight-word-maker',
  dot_marker_pdf_download: 'dot-marker-maker',
  dot_marker_pdf_print: 'dot-marker-maker',
  sentence_builder_pdf_download: 'sentence-builder-maker',
  sentence_builder_pdf_print: 'sentence-builder-maker',
  certificate_pdf_download: 'certificate-maker',
  certificate_pdf_print: 'certificate-maker',
  letter_to_santa_pdf_download: 'letter-to-santa-maker',
  letter_to_santa_pdf_print: 'letter-to-santa-maker',
  color_by_code_pdf_download: 'color-by-code-maker',
  color_by_code_pdf_print: 'color-by-code-maker',
  holiday_cards_pdf_download: 'holiday-cards-maker',
  holiday_cards_pdf_print: 'holiday-cards-maker',
};

function getCurrentSessionId(): string | undefined {
  if (typeof window === 'undefined') return undefined;
  try {
    return window.sessionStorage.getItem('kinderesl_sid') || undefined;
  } catch {
    return undefined;
  }
}

function postAnalyticsEvent(payload: Record<string, unknown>): void {
  if (typeof window === 'undefined') return;
  try {
    const enrichedPayload =
      payload.sessionId !== undefined
        ? payload
        : { ...payload, sessionId: getCurrentSessionId() };
    const json = JSON.stringify(enrichedPayload);
    if (
      typeof navigator !== 'undefined' &&
      typeof navigator.sendBeacon === 'function'
    ) {
      try {
        const blob = new Blob([json], { type: 'text/plain;charset=UTF-8' });
        if (navigator.sendBeacon('/api/analytics/event', blob)) {
          return;
        }
      } catch {
        // Fallback to keepalive fetch below
      }
    }
    fetch('/api/analytics/event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: json,
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Analytics should never break interactive UI
  }
}

export type DownloadSource =
  | 'page'
  | 'sticky'
  | 'modal'
  | 'modal_retry'
  | 'print'
  | 'lesson_pack'
  | 'lesson_pack_all';

export function trackDownloadCtaClick(input: {
  slug: string;
  paper: 'letter' | 'a4';
  color: 'color' | 'bw';
  source: DownloadSource;
}): void {
  if (!input.slug) return;
  postAnalyticsEvent({
    type: 'download_cta_click',
    slug: input.slug,
    paper: input.paper,
    color: input.color,
    source: input.source,
  });
  trackEvent('download_cta_click', {
    worksheet_slug: input.slug,
    paper_size: input.paper,
    color_variant: input.color,
    download_source: input.source,
  });
}

export function recordWorksheetDownloadInDb(
  input:
    | string
    | {
        slug: string;
        paper?: 'letter' | 'a4';
        color?: 'color' | 'bw';
        source?: DownloadSource;
      }
): void {
  const payload =
    typeof input === 'string'
      ? { type: 'download', slug: input }
      : {
          type: 'download',
          slug: input.slug,
          paper: input.paper || 'letter',
          color: input.color || 'bw',
          source: input.source || 'page',
        };
  if (!payload.slug) return;
  postAnalyticsEvent(payload);
}

export function trackEvent(
  eventName: string,
  params?: Record<string, string | number | boolean>
): void {
  if (typeof window === 'undefined') return;
  try {
    const payload = params || {};
    if (typeof window.gtag === 'function') {
      window.gtag('event', eventName, payload);
    }
    if (!Array.isArray(window.dataLayer)) {
      window.dataLayer = [];
    }
    window.dataLayer.push({
      event: eventName,
      ...payload,
    });

    const toolSlug = TOOL_EVENT_TO_SLUG[eventName];
    if (toolSlug) {
      postAnalyticsEvent({ type: 'tool_download', slug: toolSlug });
    }
  } catch {
    // Analytics should never break interactive UI
  }
}

export function trackInteraction(
  category: 'listen' | 'game' | 'classes' | 'whats_new',
  action: string,
  target: string,
  meta?: Record<string, string | number | boolean>
): void {
  if (typeof window === 'undefined') return;
  try {
    postAnalyticsEvent({
      type: 'interaction',
      category,
      action,
      target,
      meta: meta || null,
    });
    trackEvent(`${category}_${action}`, {
      target,
      ...(meta || {}),
    });
  } catch {
    // Analytics should never break interactive UI
  }
}

export function trackPdfDownload(input: {
  slug: string;
  title: string;
  subject: string;
  pages: number;
  paperSize: 'letter' | 'a4';
  colorVariant?: 'color' | 'bw';
  fileName: string;
  source: DownloadSource;
}): void {
  trackEvent('pdf_download', {
    worksheet_slug: input.slug,
    worksheet_title: input.title,
    worksheet_subject: input.subject,
    paper_size: input.paperSize,
    color_variant: input.colorVariant || 'bw',
    pages: input.pages,
    file_name: input.fileName,
    file_extension: 'pdf',
    download_source: input.source,
  });
}
