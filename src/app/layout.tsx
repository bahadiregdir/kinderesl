import type { Metadata, Viewport } from 'next';
import '@/app/globals.css';
import { siteConfig, getSiteUrl } from '@/config/site';
import { DEFAULT_OG_IMAGE } from '@/lib/seo-meta';
import { fetchSiteSettings } from '@/lib/worksheets-store';
import { SiteChrome } from '@/components/SiteChrome';

export const viewport: Viewport = {
  themeColor: '#2E6B6B',
  width: 'device-width',
  initialScale: 1,
};

export async function generateMetadata(): Promise<Metadata> {
  const siteUrl = getSiteUrl();
  const settings = await fetchSiteSettings();
  const pinterestToken =
    settings.pinterest?.verificationToken?.trim() || 'aa4c9de8951410f3a9fadfa2970f32d4';
  const googleVerification = settings.analytics?.googleSiteVerification?.trim() || '';
  const defaultTitle = `${siteConfig.name} – Free Printable Preschool & ESL Worksheets`;

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: defaultTitle,
      template: `%s | ${siteConfig.name}`,
    },
    description: siteConfig.description,
    applicationName: siteConfig.name,
    authors: [{ name: settings.author.name, url: `${siteUrl}/about` }],
    creator: settings.author.name,
    publisher: siteConfig.legalName,
    formatDetection: {
      email: false,
      address: false,
      telephone: false,
    },
    openGraph: {
      type: 'website',
      locale: 'en_US',
      siteName: siteConfig.name,
      title: defaultTitle,
      description: siteConfig.description,
      images: [DEFAULT_OG_IMAGE],
    },
    twitter: {
      card: 'summary_large_image',
      title: defaultTitle,
      description: siteConfig.description,
      images: [DEFAULT_OG_IMAGE.url],
    },
    ...(googleVerification
      ? { verification: { google: googleVerification } }
      : {}),
    icons: {
      icon: [
        { url: '/favicon.ico' },
        { url: '/favicon-96x96.png', sizes: '96x96', type: 'image/png' },
        { url: '/favicon.svg', type: 'image/svg+xml' },
      ],
      shortcut: '/favicon.ico',
      apple: '/apple-touch-icon.png',
    },
    manifest: '/site.webmanifest',
    appleWebApp: {
      title: 'KinderESL',
    },
    other: {
      ...(pinterestToken !== '' ? { 'p:domain_verify': pinterestToken } : {}),
      'pinterest-rich-pin': 'true',
      'mnd-ver': 'yf9qjsfln5b8q7qpivxzjw',
    },
    robots: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const currentSiteUrl = getSiteUrl();
  const settings = await fetchSiteSettings();

  const orgSchema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${currentSiteUrl}/#organization`,
    name: siteConfig.legalName,
    url: currentSiteUrl,
    logo: `${currentSiteUrl}/images/og-default.jpg`,
  };

  if (settings.pinterest?.url && settings.pinterest.url.trim() !== '') {
    orgSchema.sameAs = [settings.pinterest.url];
  }

  const websiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${currentSiteUrl}/#website`,
    name: siteConfig.name,
    url: currentSiteUrl,
    publisher: { '@id': `${currentSiteUrl}/#organization` },
    potentialAction: {
      '@type': 'SearchAction',
      target: `${currentSiteUrl}/worksheets?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };

  const hasAdSenseClient =
    Boolean(settings.adsense.client) &&
    !settings.adsense.client.startsWith('ca-pub-XXX') &&
    settings.adsense.client.trim() !== '';
  const isRealAdSense = settings.adsense.enabled && hasAdSenseClient;

  const ga4Id = settings.analytics?.ga4MeasurementId?.trim() || '';
  const isRealGa4 = /^G-[A-Z0-9]+$/i.test(ga4Id);
  const gtmId = settings.analytics?.gtmContainerId?.trim() || '';
  const isRealGtm = /^GTM-[A-Z0-9]+$/i.test(gtmId);

  return (
    <html lang="en" className="h-full scroll-smooth">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
        />
        {/* Google Consent Mode v2 defaults (runs before GTM, GA4, and AdSense) */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=window.gtag||gtag;var c=null;try{c=localStorage.getItem('kinderesl_cookie_consent');}catch(e){}var tz='';try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||'';}catch(e){}var isEea=(tz.indexOf('Europe/')===0&&tz!=='Europe/Istanbul'&&tz!=='Europe/Moscow')||tz==='Atlantic/Reykjavik'||tz==='Atlantic/Canary'||tz==='Atlantic/Azores'||tz==='Atlantic/Madeira';var adGranted=c==='accepted';var analyticsGranted=adGranted||(c!=='rejected'&&!isEea);gtag('consent','default',{ad_storage:adGranted?'granted':'denied',ad_user_data:adGranted?'granted':'denied',ad_personalization:adGranted?'granted':'denied',analytics_storage:analyticsGranted?'granted':'denied',functionality_storage:'granted',security_storage:'granted',wait_for_update:500});window.adsbygoogle=window.adsbygoogle||[];window.adsbygoogle.requestNonPersonalizedAds=adGranted?0:1;}catch(e){}})();`,
          }}
        />
        {/* Google Tag Manager (disabled on /admin) */}
        {isRealGtm && (
          <script
            dangerouslySetInnerHTML={{
              __html: `if(!window.location.pathname.startsWith('/admin')){window.dataLayer=window.dataLayer||[];window.dataLayer.push({'gtm.start':new Date().getTime(),event:'gtm.js'});function gtag(){dataLayer.push(arguments);}gtag('js',new Date());var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtm.js?id='+${JSON.stringify(gtmId)};document.head.appendChild(s);}`,
            }}
          />
        )}
        {/* Anonymous GA4 (no advertising signals, IP anonymized, disabled on /admin) */}
        {isRealGa4 && (
          <script
            dangerouslySetInnerHTML={{
              __html: `if(!window.location.pathname.startsWith('/admin')){window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config',${JSON.stringify(ga4Id)},{anonymize_ip:true,allow_google_signals:false,allow_ad_personalization_signals:false});var g=document.createElement('script');g.async=true;g.src='https://www.googletagmanager.com/gtag/js?id='+${JSON.stringify(ga4Id)};document.head.appendChild(g);}else{window[${JSON.stringify(`ga-disable-${ga4Id}`)}]=true;}`,
            }}
          />
        )}
        {/* Google AdSense CMP Script (kept whenever a real ca-pub client is saved so review stays valid) */}
        {hasAdSenseClient && (
          <script
            dangerouslySetInnerHTML={{
              __html: `(function(){var p=window.location.pathname||'';if(p==='/games'||p.indexOf('/games/')===0||p.indexOf('/admin')===0)return;var s=document.createElement('script');s.async=true;s.crossOrigin='anonymous';s.src=${JSON.stringify(`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${settings.adsense.client}`)};document.head.appendChild(s);})();`,
            }}
          />
        )}
        {/* Temporary Mondiad banner delivery while AdSense display slots are paused */}
        {!isRealAdSense && (
          <script
            dangerouslySetInnerHTML={{
              __html: `(function(){var p=window.location.pathname||'';if(p==='/games'||p.indexOf('/games/')===0||p.indexOf('/admin')===0)return;var s=document.createElement('script');s.async=true;s.src='https://ss.hokmnd.com/banner.js';document.head.appendChild(s);})();`,
            }}
          />
        )}
      </head>
      <body className="min-h-full flex flex-col bg-white text-slate-800 antialiased selection:bg-[#2E6B6B] selection:text-white">
        {isRealGtm && (
          <noscript>
            <iframe
              src={`https://www.googletagmanager.com/ns.html?id=${gtmId}`}
              height="0"
              width="0"
              style={{ display: 'none', visibility: 'hidden' }}
            />
          </noscript>
        )}
        <SiteChrome whatsNew={settings.whatsNew}>{children}</SiteChrome>
      </body>
    </html>
  );
}
