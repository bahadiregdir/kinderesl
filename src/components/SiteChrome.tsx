'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { LessonPackProvider } from '@/context/LessonPackContext';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { LessonPackDrawer } from '@/components/LessonPackDrawer';
import { AdPreviewBanner } from '@/components/AdPreviewBanner';
import { SiteAnalyticsTracker } from '@/components/SiteAnalyticsTracker';

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || '/';
  const isAdmin = pathname.startsWith('/admin');
  const isStandaloneGame = pathname.startsWith('/games/') && pathname !== '/games';

  return (
    <LessonPackProvider>
      {isAdmin ? (
        <>{children}</>
      ) : isStandaloneGame ? (
        <>
          <SiteAnalyticsTracker />
          <main className="flex-1">{children}</main>
        </>
      ) : (
        <>
          <SiteAnalyticsTracker />
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <LessonPackDrawer />
          <AdPreviewBanner />
        </>
      )}
    </LessonPackProvider>
  );
}
