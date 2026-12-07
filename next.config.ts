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
    ];
  },
  async rewrites() {
    return {
      afterFiles: [
        {
          source: '/clipart-color/:path*',
          destination: 'https://cdn.kinderesl.com/clipart-color/:path*',
        },
        {
          source: '/games/:slug/assets/:path*',
          destination: 'https://cdn.kinderesl.com/games/:slug/assets/:path*',
        },
        {
          source: '/audio/:path*',
          destination: 'https://cdn.kinderesl.com/audio/:path*',
        },
      ],
    };
  },
  async headers() {
    return [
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
