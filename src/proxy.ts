import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { ADMIN_COOKIE_NAME, verifySessionToken } from '@/lib/admin-auth';

export function proxy(request: NextRequest) {
  const host = (request.headers.get('host') || '').toLowerCase();
  const { pathname, search } = request.nextUrl;

  // 0. 301 Permanent Redirect from www.kinderesl.com to apex https://kinderesl.com
  if (host === 'www.kinderesl.com') {
    const destination = new URL(`https://kinderesl.com${pathname}${search}`);
    return NextResponse.redirect(destination, { status: 301 });
  }

  // 1. 301 Permanent Redirect from kinderesl.vercel.app to kinderesl.com
  // ONLY active when custom domain is registered and connected (ENABLE_DOMAIN_REDIRECT=true)
  // Default is OFF so kinderesl.vercel.app functions normally without DNS NXDOMAIN errors.
  const enableDomainRedirect = process.env.ENABLE_DOMAIN_REDIRECT === 'true';
  if (enableDomainRedirect && (host === 'kinderesl.vercel.app' || host.endsWith('.vercel.app'))) {
    const destination = new URL(`https://kinderesl.com${pathname}${search}`);
    return NextResponse.redirect(destination, { status: 301 });
  }

  // 2. Admin-only protection for /games/* subpaths & standalone game files
  // (/games itself renders a "Coming Soon" page to non-admins via page.tsx)
  if (pathname.startsWith('/games/')) {
    const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
    const isAdmin = verifySessionToken(token);
    if (!isAdmin) {
      if (/\.(html|js|css|png|jpg|jpeg|svg|m4a|mp3|wav|json)$/i.test(pathname)) {
        return new NextResponse('Forbidden — Admin login required', { status: 403 });
      }
      const gamesUrl = new URL('/games', request.url);
      return NextResponse.redirect(gamesUrl);
    }
  }

  const response = NextResponse.next();

  // Security headers across all routes
  response.headers.set('X-Frame-Options', 'SAMEORIGIN');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');

  // 3. Set X-Robots-Tag: noindex, nofollow on all hosts other than canonical production domain,
  // and ALWAYS on /admin, /api, and /games routes regardless of host.
  const isProductionDomain = host === 'kinderesl.com' || host === 'www.kinderesl.com';
  const isLocalhost = host.startsWith('localhost') || host.startsWith('127.0.0.1');
  const isAdminOrApiOrGames =
    pathname.startsWith('/admin') ||
    pathname.startsWith('/api/') ||
    pathname === '/games' ||
    pathname.startsWith('/games/');

  if (isAdminOrApiOrGames || (!isProductionDomain && !isLocalhost)) {
    response.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
  }

  // 4. Add rel="canonical" Link header for any worksheet PDF served directly by Next.js
  const pdfMatch = /^\/worksheets\/([^/]+)\/[^/]+\.pdf$/i.exec(pathname);
  if (pdfMatch) {
    response.headers.set(
      'Link',
      `<https://kinderesl.com/worksheets/${pdfMatch[1]}>; rel="canonical"`
    );
  }

  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};
