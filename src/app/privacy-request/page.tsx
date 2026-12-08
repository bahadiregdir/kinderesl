import React from 'react';
import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { PrivacyRequestClient } from '@/components/PrivacyRequestClient';
import { buildSeoDescription, buildSeoTitle } from '@/lib/seo-meta';
import { ShieldCheck } from 'lucide-react';

export const metadata: Metadata = {
  title: buildSeoTitle('Privacy & Data Deletion Request'),
  description: buildSeoDescription(
    'Manage your cookie preferences, clear local browser storage, or permanently delete your email records from KinderESL.'
  ),
  alternates: { canonical: '/privacy-request' },
};

export default function PrivacyRequestPage() {
  return (
    <div>
      <div className="bg-slate-50 border-b border-slate-200/80">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={[{ label: 'Privacy & Data Deletion' }]} />
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <header className="max-w-2xl space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#F0F7F7] text-[#2E6B6B] border border-[#d0e3e3]">
            <ShieldCheck className="w-3.5 h-3.5 text-[#2E6B6B]" />
            <span>GDPR &amp; Privacy Controls</span>
          </span>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight font-heading">
            Privacy &amp; Data Deletion Request
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            Manage your cookie settings, clear data saved locally in your browser, or request permanent deletion of your email address from our database.
          </p>
        </header>

        <PrivacyRequestClient />
      </div>
    </div>
  );
}
