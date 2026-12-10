'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { LessonPackProvider } from '@/context/LessonPackContext';
import { MyClassesProvider } from '@/context/MyClassesContext';
import { FeedbackProvider } from '@/context/FeedbackContext';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { LessonPackDrawer } from '@/components/LessonPackDrawer';
import { MyClassesDrawer } from '@/components/MyClassesDrawer';
import { FeedbackModal } from '@/components/FeedbackModal';
import { AdPreviewBanner } from '@/components/AdPreviewBanner';
import { WhatsNewToast } from '@/components/WhatsNewToast';
import { SiteAnalyticsTracker } from '@/components/SiteAnalyticsTracker';
import { CookieConsentBanner } from '@/components/CookieConsentBanner';
import type { SiteSettings } from '@/types/worksheet';

export function SiteChrome({
  children,
  whatsNew,
}: {
  children: React.ReactNode;
  whatsNew?: SiteSettings['whatsNew'];
}) {
  const pathname = usePathname() || '/';
  const isAdmin = pathname.startsWith('/admin');

  return (
    <LessonPackProvider>
      <MyClassesProvider>
        <FeedbackProvider>
          {isAdmin ? (
            <>{children}</>
          ) : (
            <>
              <a
                href="#main-content"
                className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[#2E6B6B] focus:text-white focus:text-xs focus:font-bold focus:shadow-lg"
              >
                Skip to main content
              </a>
              <SiteAnalyticsTracker />
              <Navbar />
              <main id="main-content" className="flex-1">{children}</main>
              <Footer />
              <LessonPackDrawer />
              <MyClassesDrawer />
              <FeedbackModal />
              <WhatsNewToast config={whatsNew} />
              <CookieConsentBanner />
              <AdPreviewBanner />
            </>
          )}
        </FeedbackProvider>
      </MyClassesProvider>
    </LessonPackProvider>
  );
}
