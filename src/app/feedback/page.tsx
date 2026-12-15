import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { FeedbackForm } from '@/components/FeedbackForm';

export const metadata: Metadata = {
  title: 'Give Feedback',
  description:
    'Share ideas, suggestions, or report an issue on KinderESL. Your feedback helps us make KinderESL better for teachers and young learners.',
  alternates: {
    canonical: 'https://kinderesl.com/feedback',
  },
};

export default function FeedbackPage() {
  return (
    <div className="min-h-[70vh] bg-gradient-to-b from-[#FAF8F5] to-white py-10 sm:py-14 px-4 sm:px-6">
      <div className="max-w-xl mx-auto space-y-6">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#2E6B6B] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to KinderESL</span>
          </Link>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-8">
          <FeedbackForm
            initialPagePath="/feedback"
            initialPageContext="General Website"
            showHeader
            headingAs="h1"
          />
        </div>
      </div>
    </div>
  );
}
