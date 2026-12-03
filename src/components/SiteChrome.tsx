'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { LessonPackProvider } from '@/context/LessonPackContext';
import { MyClassesProvider } from '@/context/MyClassesContext';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { LessonPackDrawer } from '@/components/LessonPackDrawer';
import { MyClassesDrawer } from '@/components/MyClassesDrawer';
import { AdPreviewBanner } from '@/components/AdPreviewBanner';
import { SiteAnalyticsTracker } from '@/components/SiteAnalyticsTracker';

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || '/';
  const isAdmin = pathname.startsWith('/admin');
  const isStandaloneGame = pathname === '/games/good-morning-farm';

  return (
    <LessonPackProvider>
      <MyClassesProvider>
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
            <MyClassesDrawer />
            <AdPreviewBanner />
          </>
        )}
      </MyClassesProvider>
    </LessonPackProvider>
  );
}
