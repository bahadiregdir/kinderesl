'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

const SESSION_KEY = 'kinderesl_sid';

function getAnonymousSessionId(): string {
  try {
    const existing = window.sessionStorage.getItem(SESSION_KEY);
    if (existing) return existing;
    const generated =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID().replace(/-/g, '').slice(0, 24)
        : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
    window.sessionStorage.setItem(SESSION_KEY, generated);
    return generated;
  } catch {
    return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
  }
}

function getExternalReferrerHost(): string | null {
  try {
    if (!document.referrer) return null;
    const refHost = new URL(document.referrer).hostname.toLowerCase();
    const curHost = window.location.hostname.toLowerCase();
    if (!refHost || refHost === curHost || refHost === `www.${curHost}` || `www.${refHost}` === curHost) {
      return null;
    }
    return refHost;
  } catch {
    return null;
  }
}

function sendAnalyticsBeacon(payload: Record<string, unknown>, useBeacon = false): void {
  const json = JSON.stringify(payload);
  if (useBeacon && typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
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
}

export function SiteAnalyticsTracker() {
  const pathname = usePathname() || '/';
  const sessionRef = useRef<string>('');
  const currentPathRef = useRef<string | null>(null);
  const enteredAtRef = useRef<number>(0);
  const pageViewSentRef = useRef<boolean>(false);
  const exitSentForCurrentRef = useRef<boolean>(false);
  const lastInteractionAtRef = useRef<number>(0);

  useEffect(() => {
    if (pathname.startsWith('/admin') || pathname.startsWith('/api')) return;
    if (typeof navigator !== 'undefined' && navigator.webdriver === true) return;

    if (!sessionRef.current) {
      sessionRef.current = getAnonymousSessionId();
    }
    const sessionId = sessionRef.current;

    if (currentPathRef.current && currentPathRef.current !== pathname && pageViewSentRef.current) {
      const durationMs = enteredAtRef.current > 0 ? Date.now() - enteredAtRef.current : 0;
      sendAnalyticsBeacon(
        {
          type: 'exit',
          path: currentPathRef.current,
          sessionId,
          durationMs,
        },
        true
      );
    }

    currentPathRef.current = pathname;
    enteredAtRef.current = Date.now();
    lastInteractionAtRef.current = Date.now();
    pageViewSentRef.current = false;
    exitSentForCurrentRef.current = false;

    const sendPageViewNow = () => {
      if (pageViewSentRef.current) return;
      if (document.visibilityState === 'hidden') return;
      pageViewSentRef.current = true;

      const deviceType = window.innerWidth < 768 ? 'mobile' : 'desktop';
      const referrerHost = getExternalReferrerHost();
      const searchParams = new URLSearchParams(window.location.search);
      const queryUtmSource = searchParams.get('utm_source')?.trim().toLowerCase().slice(0, 60) || null;
      if (queryUtmSource === 'test') {
        try {
          window.sessionStorage.setItem('kinderesl_test_internal', '1');
        } catch {
          // Ignore sessionStorage errors
        }
      }
      let isTestSession = queryUtmSource === 'test';
      if (!isTestSession) {
        try {
          isTestSession = window.sessionStorage.getItem('kinderesl_test_internal') === '1';
        } catch {
          isTestSession = false;
        }
      }
      const rawUtmSource = queryUtmSource || (isTestSession ? 'test' : null);
      const rawUtmMedium = searchParams.get('utm_medium')?.trim().toLowerCase().slice(0, 60) || null;

      sendAnalyticsBeacon(
        {
          type: 'pageview',
          path: pathname,
          referrerHost,
          sessionId,
          deviceType,
          utmSource: rawUtmSource,
          utmMedium: rawUtmMedium,
        },
        false
      );
    };

    // Wait 2.5s of visible dwell OR real human interaction before counting a pageview.
    // This filters out headless web-rendering bots (e.g. Google WRS / The Dalles) that snapshot in <1.5s.
    const dwellTimer = window.setTimeout(sendPageViewNow, 2500);
    const onHumanSignal = () => {
      lastInteractionAtRef.current = Date.now();
      sendPageViewNow();
    };

    window.addEventListener('pointerdown', onHumanSignal, { passive: true, once: true });
    window.addEventListener('keydown', onHumanSignal, { passive: true, once: true });
    window.addEventListener('scroll', onHumanSignal, { passive: true, once: true });
    window.addEventListener('touchstart', onHumanSignal, { passive: true, once: true });

    return () => {
      window.clearTimeout(dwellTimer);
      window.removeEventListener('pointerdown', onHumanSignal);
      window.removeEventListener('keydown', onHumanSignal);
      window.removeEventListener('scroll', onHumanSignal);
      window.removeEventListener('touchstart', onHumanSignal);
    };
  }, [pathname]);

  useEffect(() => {
    if (typeof navigator !== 'undefined' && navigator.webdriver === true) return;

    const flushExit = () => {
      if (!pageViewSentRef.current) return;
      if (exitSentForCurrentRef.current || !currentPathRef.current || !sessionRef.current) return;
      exitSentForCurrentRef.current = true;
      const durationMs = enteredAtRef.current > 0 ? Date.now() - enteredAtRef.current : 0;
      sendAnalyticsBeacon(
        {
          type: 'exit',
          path: currentPathRef.current,
          sessionId: sessionRef.current,
          durationMs,
        },
        true
      );
    };

    const sendHeartbeat = () => {
      if (!pageViewSentRef.current) return;
      if (document.visibilityState !== 'visible') return;
      if (!currentPathRef.current || !sessionRef.current) return;
      if (currentPathRef.current.startsWith('/admin') || currentPathRef.current.startsWith('/api')) {
        return;
      }
      if (document.visibilityState !== 'visible') return;
      if (Date.now() - lastInteractionAtRef.current >= 5 * 60 * 1000) return;

      const deviceType = window.innerWidth < 768 ? 'mobile' : 'desktop';
      sendAnalyticsBeacon(
        {
          type: 'ping',
          path: currentPathRef.current,
          sessionId: sessionRef.current,
          deviceType,
        },
        false
      );
    };

    const markInteraction = () => {
      if (!currentPathRef.current || currentPathRef.current.startsWith('/admin')) return;
      lastInteractionAtRef.current = Date.now();
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        flushExit();
      } else if (document.visibilityState === 'visible') {
        exitSentForCurrentRef.current = false;
        lastInteractionAtRef.current = Date.now();
        sendHeartbeat();
      }
    };

    const heartbeatTimer = window.setInterval(sendHeartbeat, 120_000);
    window.addEventListener('pagehide', flushExit);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('pointerdown', markInteraction, { passive: true });
    window.addEventListener('keydown', markInteraction, { passive: true });
    window.addEventListener('scroll', markInteraction, { passive: true });
    window.addEventListener('touchstart', markInteraction, { passive: true });
    return () => {
      window.clearInterval(heartbeatTimer);
      window.removeEventListener('pagehide', flushExit);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pointerdown', markInteraction);
      window.removeEventListener('keydown', markInteraction);
      window.removeEventListener('scroll', markInteraction);
      window.removeEventListener('touchstart', markInteraction);
    };
  }, []);

  return null;
}
