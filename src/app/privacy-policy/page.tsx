import type { Metadata } from 'next';
import Link from 'next/link';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { siteConfig, getSiteUrl, resolveContactEmail } from '@/config/site';
import { fetchSiteSettings } from '@/lib/worksheets-store';
import { DEFAULT_OG_IMAGE, buildSeoDescription } from '@/lib/seo-meta';
import { ShieldCheck, Lock } from 'lucide-react';

const siteUrl = getSiteUrl();
const pageUrl = `${siteUrl}/privacy-policy`;
const pageDescription = buildSeoDescription(
  `Privacy Policy for ${siteConfig.name}. Explains our data collection practices, service providers, adult teacher/parent audience, COPPA compliance, and AdSense disclosures.`
);

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: pageDescription,
  alternates: {
    canonical: pageUrl,
  },
  openGraph: {
    title: 'Privacy Policy',
    description: pageDescription,
    url: pageUrl,
    type: 'website',
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Privacy Policy',
    description: pageDescription,
    images: [DEFAULT_OG_IMAGE.url],
  },
};

export default async function PrivacyPolicyPage() {
  const settings = await fetchSiteSettings();
  const contactEmail = resolveContactEmail(settings.contactEmail);

  return (
    <>
      <div className="bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={[{ label: 'Privacy Policy' }]} />
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
        <header className="mb-8 pb-6 border-b border-slate-200">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#2E6B6B] bg-[#F0F7F7] px-2.5 py-1 rounded mb-3">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Compliance &amp; Data Transparency</span>
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mb-2">
            Privacy Policy
          </h1>
          <p className="text-xs text-slate-600">
            Last Updated: December 2, 2026 · Effective Date: November 18, 2026
          </p>
        </header>

        <div className="prose prose-slate max-w-none text-sm leading-relaxed space-y-6 text-slate-700">
          <section className="bg-[#F0F7F7] border border-[#d0e3e3] p-5 rounded-xl text-slate-800 font-medium">
            <h2 className="text-base font-bold text-[#2E6B6B] mt-0 mb-2 flex items-center gap-2">
              <Lock className="w-4 h-4" />
              <span>Site Audience &amp; Children’s Privacy (COPPA)</span>
            </h2>
            <p className="text-xs sm:text-sm mb-0">
              KinderESL.com is an educational publishing resource intended strictly for adult educators, school teachers, curriculum coordinators, and parents. <strong>This website is NOT directed to children under the age of 13</strong> in compliance with the Children’s Online Privacy Protection Act (COPPA), GDPR, and international privacy laws. All PDF downloads, audio boards, and printable makers are designed for adults to print and use with young learners. We do not offer child accounts and we do not knowingly collect personal information from children under 13.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-slate-900">1. Information We Collect</h2>
            <p>
              When you browse KinderESL.com, we process only the minimal technical and voluntary data required to operate the site and deliver printables:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li>
                <strong>Technical &amp; Usage Events:</strong> Page views, referral paths, device/browser type, coarse country/region metadata, PDF download counts, and interactive tool/audio usage events recorded without user accounts.
              </li>
              <li>
                <strong>Newsletter Subscriptions:</strong> If an adult visitor submits the newsletter form, we store their email address, selected role (teacher, parent, or homeschooler), and signup source.
              </li>
              <li>
                <strong>Printable Requests &amp; Direct Emails:</strong> If you submit a worksheet request form or email us, we process the email address and message you provide in order to reply.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-slate-900">2. Service Providers &amp; Data Processors</h2>
            <p>
              KinderESL.com relies on the following technical providers to host pages, store aggregate counts, and measure site performance:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li>
                <strong>Vercel:</strong> Hosts and serves the web application and edge responses.
              </li>
              <li>
                <strong>Neon PostgreSQL:</strong> Stores worksheet catalog metadata, aggregate anonymous analytics events, newsletter subscriptions, and worksheet request submissions.
              </li>
              <li>
                <strong>Google Tag Manager (GTM-WWVHMXSK) &amp; Google Analytics 4 (when enabled):</strong> Collects aggregate traffic and performance insights on public pages (disabled on administrative routes).
              </li>
              <li>
                <strong>Pinterest Domain Verification &amp; Rich Pins:</strong> Uses site verification metadata and OpenGraph tags so educators can save printable previews to Pinterest boards.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-slate-900">3. Cookies &amp; Advertising (Google AdSense)</h2>
            <p>
              KinderESL.com uses essential browser storage/cookies for site functionality and, when advertising is enabled, uses Google AdSense to help fund free educational resources.
            </p>
            <p>
              Google and its partners may use cookies or similar identifiers to serve ads based on your visits to this site or other sites on the Internet. For more details, review{' '}
              <a
                href="https://policies.google.com/technologies/partner-sites"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#2E6B6B] underline"
              >
                How Google uses data when you use our partners&apos; sites or apps
              </a>
              .
            </p>
            <p>
              When advertising is active for visitors in the EEA, UK, or Switzerland, consent is managed via a Google-certified Consent Management Platform (Google Funding Choices) prior to serving personalized ads. You can opt out of personalized advertising at any time through{' '}
              <a
                href="https://adssettings.google.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#2E6B6B] underline"
              >
                Google Ad Settings
              </a>
              ,{' '}
              <a
                href="https://www.aboutads.info/choices/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#2E6B6B] underline"
              >
                aboutads.info
              </a>
              , or{' '}
              <a
                href="https://www.youronlinechoices.eu/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#2E6B6B] underline"
              >
                youronlinechoices.eu
              </a>
              .
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-slate-900">4. Data Retention &amp; Your Rights</h2>
            <p>
              We retain aggregate analytics events solely for site improvement and keep newsletter or request emails only until you unsubscribe or ask us to delete them. Under GDPR, UK GDPR, and CCPA, you may request access to, correction of, or deletion of any personal information you have submitted to us. You can clear local browser storage, update cookie preferences, or permanently delete your email records anytime on our{' '}
              <Link href="/privacy-request" className="text-[#2E6B6B] font-semibold underline">
                Privacy &amp; Data Deletion Request
              </Link>{' '}
              page.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-slate-900">5. Contact Information</h2>
            <p>
              If you have privacy questions or would like your email removed from our newsletter or request logs, please write to:{' '}
              <a href={`mailto:${contactEmail}`} className="text-[#2E6B6B] font-bold underline">
                {contactEmail}
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </>
  );
}
