'use client';

import React, { createContext, useCallback, useContext, useState } from 'react';
import { usePathname } from 'next/navigation';

export interface FeedbackOpenOptions {
  pagePath?: string;
  pageContext?: string;
}

interface FeedbackContextValue {
  isOpen: boolean;
  pagePath: string;
  pageContext: string;
  openFeedback: (opts?: FeedbackOpenOptions) => void;
  closeFeedback: () => void;
}

const FeedbackContext = createContext<FeedbackContextValue | null>(null);

export function inferPageContext(pathname: string): string {
  const clean = (pathname || '/').split('?')[0];
  if (clean === '/' || clean === '') return 'Home Page';
  if (clean.startsWith('/games/')) {
    const slug = clean.replace('/games/', '').replace(/-/g, ' ');
    return `Smartboard Game: ${slug}`;
  }
  if (clean === '/games') return 'Smartboard Games Hub';
  if (clean.startsWith('/worksheets/')) {
    const slug = clean.replace('/worksheets/', '').replace(/-/g, ' ');
    return `Worksheet: ${slug}`;
  }
  if (clean === '/worksheets') return 'Worksheets Directory';
  if (clean.startsWith('/tools/')) {
    const slug = clean.replace('/tools/', '').replace(/-/g, ' ');
    return `Teaching Tool: ${slug}`;
  }
  if (clean === '/tools') return 'Teaching Tools';
  if (clean.startsWith('/sunday-packs/')) {
    const slug = clean.replace('/sunday-packs/', '').replace(/-/g, ' ');
    return `Sunday Pack: ${slug}`;
  }
  if (clean === '/sunday-packs') return 'Sunday Packs';
  if (clean.startsWith('/activities/')) {
    const slug = clean.replace('/activities/', '').replace(/-/g, ' ');
    return `Activity Hub: ${slug}`;
  }
  if (clean.startsWith('/listen/')) {
    const slug = clean.replace('/listen/', '').replace(/-/g, ' ');
    return `Listen & Learn: ${slug}`;
  }
  if (clean === '/feedback') return 'General Website';
  return clean;
}

export function FeedbackProvider({ children }: { children: React.ReactNode }) {
  const currentPathname = usePathname() || '/';
  const [isOpen, setIsOpen] = useState(false);
  const [pagePath, setPagePath] = useState<string>('/');
  const [pageContext, setPageContext] = useState<string>('Home Page');

  const openFeedback = useCallback(
    (opts?: FeedbackOpenOptions) => {
      const resolvedPath =
        opts?.pagePath ||
        (typeof window !== 'undefined' ? window.location.pathname : currentPathname) ||
        '/';
      const resolvedContext = opts?.pageContext || inferPageContext(resolvedPath);
      setPagePath(resolvedPath);
      setPageContext(resolvedContext);
      setIsOpen(true);
    },
    [currentPathname]
  );

  const closeFeedback = useCallback(() => {
    setIsOpen(false);
  }, []);

  return (
    <FeedbackContext.Provider
      value={{ isOpen, pagePath, pageContext, openFeedback, closeFeedback }}
    >
      {children}
    </FeedbackContext.Provider>
  );
}

export function useFeedback(): FeedbackContextValue {
  const ctx = useContext(FeedbackContext);
  if (!ctx) {
    return {
      isOpen: false,
      pagePath: '/',
      pageContext: 'Home Page',
      openFeedback: () => {},
      closeFeedback: () => {},
    };
  }
  return ctx;
}
