import type { Metadata } from 'next';
import Link from 'next/link';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { AuthorBox } from '@/components/AuthorBox';
import { siteConfig, getSiteUrl } from '@/config/site';
import { fetchAllWorksheets, fetchSiteSettings } from '@/lib/worksheets-store';
import { TOOL_COUNT } from '@/data/tools';
import { GAME_COUNT } from '@/data/games';
import { LISTEN_WORD_COUNT } from '@/lib/audio';
import { DEFAULT_OG_IMAGE, buildSeoDescription, buildSeoTitle } from '@/lib/seo-meta';
import { BookOpen, HeartHandshake, FileCheck2, Mail } from 'lucide-react';

const siteUrl = getSiteUrl();
const pageUrl = `${siteUrl}/about`;
const pageTitle = buildSeoTitle('About & Pedagogical Mission');
const pageDescription = buildSeoDescription(
  `Learn about ${siteConfig.name}'s mission to provide free, high-quality printable US Letter & A4 worksheets for preschool and kindergarten educators.`
);

export const metadata: Metadata = {
  title: pageTitle,
  description: pageDescription,
  alternates: {
    canonical: pageUrl,
  },
  openGraph: {
    title: pageTitle,
    description: pageDescription,
    url: pageUrl,
    type: 'website',
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: pageTitle,
    description: pageDescription,
    images: [DEFAULT_OG_IMAGE.url],
  },
};

export default async function AboutPage() {
  const [settings, worksheets] = await Promise.all([
    fetchSiteSettings(),
    fetchAllWorksheets(),
  ]);

  return (
    <>
      <div className="bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={[{ label: 'About & Mission' }]} />
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16 space-y-10">
        <header className="space-y-4">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#2E6B6B] bg-[#F0F7F7] px-2.5 py-1 rounded">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Mission &amp; Standards</span>
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight font-heading">
            About KinderESL &amp; Our Educational Mission
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            KinderESL is an independent early-childhood resource library created to give preschool teachers, kindergarten educators, and parents free, distraction-free printable worksheets, custom PDF makers, and spoken vocabulary audio for children ages 3 to 6 learning English.
          </p>
        </header>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Printable Worksheets', value: worksheets.length },
            { label: 'Teacher PDF Makers', value: TOOL_COUNT },
            { label: 'Smartboard Games', value: GAME_COUNT },
            { label: 'Audio Vocabulary Words', value: LISTEN_WORD_COUNT },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-center shadow-2xs"
            >
              <div className="text-2xl font-extrabold text-[#2E6B6B] font-heading">
                {stat.value}
              </div>
              <div className="text-xs font-medium text-slate-600 mt-0.5">
                {stat.label}
              </div>
            </div>
          ))}
        </div>

        <AuthorBox isCompact={false} author={settings.author} />

        <section className="space-y-4 text-sm sm:text-base text-slate-700 leading-relaxed">
          <h2 className="text-2xl font-bold text-slate-900 font-heading">
            Why KinderESL Exists
          </h2>
          <p>
            Teaching English to three-, four-, and five-year-olds requires materials designed around how young children actually see, hold a pencil, and process new sounds. Early learners who are still developing fine-motor control and hearing their first English words quickly get overwhelmed by tiny fonts, heavy decorative borders, or crowded pages with twenty exercises squeezed onto a single sheet.
          </p>
          <p>
            Finding a clean tracing sheet, picture matching page, or set of phonics flashcards often means running into paywalls, mandatory sign-up gates, or blurry scans. KinderESL removes those barriers: every worksheet, printable tool, and audio board opens directly in the browser and downloads as a crisp PDF with zero account creation required.
          </p>
        </section>

        <section className="space-y-4 text-sm sm:text-base text-slate-700 leading-relaxed">
          <h2 className="text-2xl font-bold text-slate-900 font-heading flex items-center gap-2">
            <FileCheck2 className="w-5 h-5 text-[#2E6B6B]" />
            <span>How Worksheets &amp; Tools Are Made and Reviewed</span>
          </h2>
          <p>
            Each printable starts from a concrete classroom routine—such as circle-time vocabulary review, a ten-frame counting warm-up, or a five-minute phonics center. Before a resource is published, it is checked against a practical production standard:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-slate-700">
            <li>
              <strong>Clear spacing and line height:</strong> Tracing rows use wide baselines and dashed midlines suited to small hands holding chunky crayons or beginner pencils, with starting dots marking where each stroke begins.
            </li>
            <li>
              <strong>Unambiguous pictures for ESL learners:</strong> Every illustration is selected so a child who does not yet read English can still identify the object—whether it is a cow, sun, hat, or ladybug—without guessing.
            </li>
            <li>
              <strong>Ink-friendly printing:</strong> Classroom copiers run on black ink. Every worksheet includes high-contrast black-and-white line art, and our interactive generators let educators toggle between Full Color and Black &amp; White before downloading.
            </li>
            <li>
              <strong>Dual paper formatting:</strong> Schools in North America print on US Letter (8.5×11 inches), while classrooms in Europe, Asia, and elsewhere print on ISO A4. Every PDF on KinderESL is formatted for both paper sizes so margins never clip.
            </li>
            <li>
              <strong>Audio &amp; QR pairing:</strong> Vocabulary sets connect directly to our{' '}
              <Link href="/listen" className="text-[#2E6B6B] font-semibold hover:underline">
                Picture Sound Library
              </Link>
              , giving children and parents a consistent pronunciation model at home or in listening centers.
            </li>
          </ul>
          <p className="text-xs sm:text-sm text-slate-600 bg-slate-50 border border-slate-200 rounded-xl p-4">
            <strong>Editorial Scope:</strong> Our teaching guides share practical classroom routines and instructional tips informed by established early-childhood and ESL practice frameworks. They are not independently audited clinical assessments or a replacement for local school curriculum requirements.
          </p>
        </section>

        <section className="space-y-6">
          <h2 className="text-2xl font-bold text-slate-900 font-heading">
            Four Core Learning Resource Standards
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
              <div className="w-8 h-8 rounded-lg bg-[#F0F7F7] text-[#2E6B6B] flex items-center justify-center font-bold text-sm mb-3">
                1
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-1.5">
                One Clear Task Per Page
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Preschoolers stay focused when a page asks them to do one or two concrete actions—such as trace, match, cut and paste, or count—rather than juggling mixed instructions.
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
              <div className="w-8 h-8 rounded-lg bg-[#F0F7F7] text-[#2E6B6B] flex items-center justify-center font-bold text-sm mb-3">
                2
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-1.5">
                Starting Dots &amp; Stroke Direction
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Consistent top-to-bottom starting dots on letters and numbers help young writers build muscle memory and avoid common reversals such as confusing b with d.
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
              <div className="w-8 h-8 rounded-lg bg-[#F0F7F7] text-[#2E6B6B] flex items-center justify-center font-bold text-sm mb-3">
                3
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-1.5">
                Low Visual Clutter
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Generous white space keeps the child’s eyes on the target letters, numbers, or pictures and doubles as coloring space once the main task is finished.
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
              <div className="w-8 h-8 rounded-lg bg-[#F0F7F7] text-[#2E6B6B] flex items-center justify-center font-bold text-sm mb-3">
                4
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-1.5">
                Oral Language First
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Every printable includes teacher notes, simple English sentence frames, and matching audio words so paper practice supports real speaking and listening.
              </p>
            </div>
          </div>
        </section>

        <section className="bg-[#F0F7F7] border border-[#d0e3e3] rounded-xl p-6 sm:p-8 flex items-start gap-4">
          <HeartHandshake className="w-8 h-8 text-[#2E6B6B] shrink-0 mt-0.5" />
          <div className="text-sm text-slate-700 leading-relaxed space-y-2">
            <h2 className="text-lg font-bold text-slate-900 font-heading">
              What Is Free &amp; How KinderESL Is Funded
            </h2>
            <p>
              All printable worksheets, all {TOOL_COUNT} custom teacher PDF makers (name tracing, letter tracing, number tracing, Elkonin sound boxes, bingo, flashcards, mini-books, and more), the Picture Sound Library, and all{' '}
              <Link href="/guides" className="text-[#2E6B6B] font-semibold hover:underline">
                teaching guides
              </Link>{' '}
              are free for personal, home, and classroom use.
            </p>
            <p>
              To cover hosting, audio storage, and ongoing resource creation without locking worksheets behind subscriptions, KinderESL is designed to be supported by non-intrusive display advertising (such as Google AdSense, once approved) that never blocks downloads or requires registration.
            </p>
          </div>
        </section>

        <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex items-start gap-4">
          <Mail className="w-7 h-7 text-[#2E6B6B] shrink-0 mt-0.5" />
          <div className="text-sm text-slate-700 leading-relaxed space-y-2">
            <h2 className="text-lg font-bold text-slate-900 font-heading">
              Report an Error or Request a Printable
            </h2>
            <p>
              If you spot a typo on a worksheet, notice an audio clip that sounds off, or want to suggest a preschool ESL topic for your class, please reach out through our{' '}
              <Link href="/contact" className="text-[#2E6B6B] font-semibold hover:underline">
                Contact &amp; Requests page
              </Link>
              . Educator feedback directly shapes what gets built next.
            </p>
          </div>
        </section>
      </div>
    </>
  );
}
