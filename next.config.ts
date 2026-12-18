import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    globalNotFound: true,
  },
  images: {
    unoptimized: true,
    remotePatterns: [
      { protocol: 'https', hostname: 'cdn.kinderesl.com' },
      { protocol: 'https', hostname: '**.r2.dev' },
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async redirects() {
    return [
      {
        source: '/:path*',
        has: [{ type: 'host' as const, value: 'www.kinderesl.com' }],
        destination: 'https://kinderesl.com/:path*',
        permanent: true,
      },
      ...(process.env.ENABLE_DOMAIN_REDIRECT === 'true'
        ? [
            {
              source: '/:path*',
              has: [{ type: 'host' as const, value: 'kinderesl.vercel.app' }],
              destination: 'https://kinderesl.com/:path*',
              permanent: true,
            },
          ]
        : []),
      // 301 Permanent Redirects from old 2-segment worksheet URLs to new direct slug URLs (Faz 3)
      {
        source: '/worksheets/literacy/:slug',
        destination: '/worksheets/:slug',
        permanent: true,
      },
      {
        source: '/worksheets/math/:slug',
        destination: '/worksheets/:slug',
        permanent: true,
      },
      {
        source: '/worksheets/thinking-skills/:slug',
        destination: '/worksheets/:slug',
        permanent: true,
      },
      {
        source: '/worksheets/esl-vocabulary/:slug',
        destination: '/worksheets/:slug',
        permanent: true,
      },
      {
        source: '/worksheets/shapes-colors/:slug',
        destination: '/worksheets/:slug',
        permanent: true,
      },
      // Redirect old /themes to unified /topics
      {
        source: '/themes/:topic',
        destination: '/topics/:topic',
        permanent: true,
      },
      {
        source: '/themes',
        destination: '/topics',
        permanent: true,
      },
      // Redirect CDN assets directly to Cloudflare R2 (avoids Vercel Fast Origin Transfer)
      {
        source: '/clipart-color/:path*',
        destination: 'https://cdn.kinderesl.com/clipart-color/:path*',
        permanent: true,
      },
      {
        source: '/games/:slug/assets/:path*',
        destination: 'https://cdn.kinderesl.com/games/:slug/assets/:path*',
        permanent: true,
      },
      {
        source: '/audio/:path*',
        destination: 'https://cdn.kinderesl.com/audio/:path*',
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
      {
        source: '/:path*',
        has: [{ type: 'host' as const, value: 'kinderesl.vercel.app' }],
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' }],
      },
      {
        source: '/admin',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' }],
      },
      {
        source: '/admin/:path*',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' }],
      },
      {
        source: '/api/:path*',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' }],
      },
      {
        source: '/games/:slug/:file(.*\\.(?:html|js|css|png|jpg|jpeg|svg|m4a|mp3|wav|json))',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' }],
      },
      {
        source: '/worksheets/:slug/:file(.*\\.pdf)',
        headers: [
          { key: 'Link', value: '<https://kinderesl.com/worksheets/:slug>; rel="canonical"' },
        ],
      },
      {
        source: '/games/:path*',
        headers: [
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          {
            key: 'Content-Security-Policy',
            value:
              "frame-ancestors 'self' https://kinderesl.com https://www.kinderesl.com https://kinderesl.vercel.app",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
