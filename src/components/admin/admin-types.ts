import type { SiteSettings, Worksheet, WorksheetRequest, WorksheetSubject } from '@/types/worksheet';
import type { StorageInfo } from '@/lib/cms-storage';

export type AdminTabId =
  | 'dashboard'
  | 'analytics'
  | 'qa'
  | 'worksheets'
  | 'mini-books'
  | 'lesson-plans'
  | 'theme-packs'
  | 'upload'
  | 'requests'
  | 'feedback'
  | 'email'
  | 'monetization'
  | 'settings';

export interface CollectionStats {
  totalWorksheets: number;
  totalPages: number;
  indexedSubjects: number;
  indexedTopics: number;
  indexedMonths: number;
  subjectStats: Array<{
    slug: WorksheetSubject;
    title: string;
    fullTitle: string;
    count: number;
    indexed: boolean;
    remainingForIndex: number;
  }>;
  topicStats: Array<{
    slug: string;
    title: string;
    count: number;
    indexed: boolean;
    remainingForIndex: number;
  }>;
  monthStats: Array<{
    slug: string;
    name: string;
    monthNumber: number;
    count: number;
    indexed: boolean;
    remainingForIndex: number;
  }>;
}

export interface AdminAnalyticsSummary {
  totalDownloads: number;
  worksheetDownloads?: number;
  toolDownloads?: number;
  topDownloaded: Array<{
    slug: string;
    title: string;
    subject: string;
    downloads: number;
  }>;
  topToolDownloads?: Array<{
    slug: string;
    downloads: number;
  }>;
  topSearches: Array<{
    query: string;
    count: number;
    zeroResults: number;
  }>;
  traffic?: {
    totalPageViews: number;
    todayPageViews: number;
    uniqueSessions30d: number;
    todaySessions: number;
    avgDurationSec: number;
    dailyVisits: Array<{ date: string; views: number; sessions: number }>;
    topPages: Array<{ path: string; views: number; exits: number; avgDurationSec: number }>;
    topReferrers: Array<{ source: string; views: number }>;
  };
}

export interface NewsletterSubscriber {
  email: string;
  role: string;
  source: string;
  createdAt: string;
}

export interface RequestPrefillDraft {
  subject: WorksheetSubject;
  titleHint: string;
  ages: string;
  skillHint: string;
}

export interface AdminBootstrapData {
  worksheets: Worksheet[];
  settings: SiteSettings | null;
  requests: WorksheetRequest[];
  stats: CollectionStats | null;
  storage: StorageInfo | null;
}

export interface DetailedAnalyticsPayload {
  days: number;
  generatedAt: string;
  overview: {
    totalViews: number;
    uniqueSessions: number;
    avgPagesPerSession: number;
    avgDurationSec: number;
    bounceRatePct: number;
    todayViews: number;
    todaySessions: number;
    worksheetDownloadsTotal: number;
    toolDownloadsTotal: number;
    subscribersTotal: number;
    periodWorksheetDownloads?: number;
    periodToolDownloads?: number;
    periodNewSubscribers?: number;
    suspectViewsCount?: number;
    internalViewsCount?: number;
  };
  dailyTrend: Array<{
    date: string;
    views: number;
    sessions: number;
  }>;
  sources: Array<{
    source: string;
    medium: string;
    views: number;
    sessions: number;
    avgDurationSec: number;
  }>;
  aiBreakdown?: Array<{
    source: string;
    views: number;
    sessions: number;
    avgDurationSec: number;
  }>;
  downloadFunnel?: {
    detailViews: number;
    ctaClicks: number;
    onsiteDownloads: number;
    directCdnPdfHits: number;
    bySource: Array<{ source: string; count: number }>;
    byVariantPaper: Array<{ label: string; count: number }>;
    recentDownloads: Array<{
      slug: string;
      paper: string;
      variant: string;
      source: string;
      isDirectCdn: boolean;
      createdAt: string;
    }>;
  };
  sections: Array<{
    section: string;
    label: string;
    views: number;
    sessions: number;
    avgDurationSec: number;
  }>;
  devices: Array<{
    deviceType: string;
    views: number;
    sessions: number;
  }>;
  countries: Array<{
    country: string;
    views: number;
    sessions: number;
  }>;
  toolsPerformance: Array<{
    slug: string;
    path: string;
    views: number;
    sessions: number;
    avgDurationSec: number;
    downloads: number;
  }>;
  songsPerformance?: Array<{
    slug: string;
    path: string;
    views: number;
    sessions: number;
    avgDurationSec: number;
    plays: number;
    prints: number;
  }>;
  topPages: Array<{
    path: string;
    views: number;
    sessions: number;
    exits: number;
    avgDurationSec: number;
  }>;
  topWorksheets: Array<{
    slug: string;
    title: string;
    subject: string;
    periodViews: number;
    totalViews: number;
    downloads: number;
  }>;
  topSearches: Array<{
    query: string;
    count: number;
    zeroResults: number;
    lastSearchedAt: string;
  }>;
  recentSessions: Array<{
    sessionId: string;
    startedAt: string;
    lastSeenAt: string;
    pageCount: number;
    downloadCount: number;
    durationSec: number;
    entryPath: string;
    exitPath: string;
    source: string;
    deviceType: string;
    country: string | null;
  }>;
  engagement: {
    listenViews: number;
    listenSessions: number;
    wordPlays: number;
    playAllCount: number;
    quizStarts: number;
    quizCorrects: number;
    qrDownloads: number;
    topWords: Array<{ word: string; plays: number }>;
    topListenPages: Array<{ path: string; views: number; sessions: number }>;
    gameViews: number;
    gameSessions: number;
    gameStarts: number;
    gameCompletes: number;
    topGames: Array<{ slug: string; views: number; starts: number; completes: number }>;
    recentListenEvents: Array<{
      action: string;
      target: string;
      createdAt: string;
    }>;
    recentGameActivity: Array<{
      type: 'view' | 'event';
      slug: string;
      action: string;
      country: string | null;
      deviceType: string | null;
      durationSec: number | null;
      createdAt: string;
    }>;
    classes: {
      created: number;
      updated: number;
      deleted: number;
      imported: number;
      exported: number;
      avgStudents: number;
      recentEvents: Array<{
        action: string;
        target: string;
        studentCount: number | null;
        totalClasses: number | null;
        createdAt: string;
      }>;
    };
    whatsNew: {
      shown: number;
      clicks: number;
      dismissals: number;
      recentEvents: Array<{
        action: string;
        target: string;
        createdAt: string;
      }>;
    };
  };
}

export interface LiveVisitorSession {
  sessionId: string;
  currentPath: string;
  entryPath: string;
  pageCount: number;
  deviceType: string;
  source: string;
  country: string | null;
  city: string | null;
  isOnline: boolean;
  startedAt: string;
  lastSeenAt: string;
  activeSeconds: number;
  secondsSinceLastSeen: number;
}

export interface LiveAnalyticsPayload {
  generatedAt: string;
  activeNowCount: number;
  active5mCount: number;
  active30mCount: number;
  visitors: LiveVisitorSession[];
  activePages: Array<{ path: string; activeNow: number; active5m: number }>;
  activeCountries: Array<{ country: string; count: number }>;
  activeDevices: { desktop: number; mobile: number };
}
