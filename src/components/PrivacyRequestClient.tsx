'use client';

import React, { useState } from 'react';
import { COOKIE_CONSENT_STORAGE_KEY } from '@/components/CookieConsentBanner';
import { CheckCircle2, Cookie, Mail, ShieldCheck, Trash2 } from 'lucide-react';

export function PrivacyRequestClient() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'sent' | 'error'>('idle');
  const [message, setMessage] = useState('');
  const [localCleared, setLocalCleared] = useState(false);

  function handleClearLocalStorage() {
    try {
      const keysToRemove: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && (k.startsWith('kinderesl') || k === COOKIE_CONSENT_STORAGE_KEY)) {
          keysToRemove.push(k);
        }
      }
      for (const k of keysToRemove) {
        localStorage.removeItem(k);
      }
      setLocalCleared(true);
    } catch {
      setLocalCleared(true);
    }
  }

  async function handleDeleteEmailSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus('submitting');
    setMessage('');
    try {
      const res = await fetch('/api/privacy/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = (await res.json()) as { ok?: boolean; message?: string; error?: string };
      if (!res.ok) {
        setStatus('error');
        setMessage(data.error || 'Could not process request.');
        return;
      }
      setStatus('sent');
      setMessage(
        data.message || 'Check your inbox for a confirmation link to complete deletion.'
      );
      setEmail('');
    } catch {
      setStatus('error');
      setMessage('Network error. Please try again.');
    }
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* 1. Email & Server Data Deletion */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-2.5 text-base font-extrabold text-slate-900">
          <span className="w-8 h-8 rounded-xl bg-[#F0F7F7] border border-[#cde0e0] flex items-center justify-center text-[#2E6B6B]">
            <Mail className="w-4 h-4" />
          </span>
          <span>Delete Email &amp; Request Records</span>
        </div>
        <p className="text-sm text-slate-600 leading-relaxed">
          If you subscribed to our weekly printable newsletter or submitted a worksheet request, enter your email below. We will send a one-click confirmation link to permanently delete your records.
        </p>

        <form onSubmit={handleDeleteEmailSubmit} className="space-y-3">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="teacher@school.edu"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#2E6B6B]"
          />
          <button
            type="submit"
            disabled={status === 'submitting'}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#2E6B6B] hover:bg-[#225151] text-white text-sm font-bold transition-colors disabled:opacity-60"
          >
            <Trash2 className="w-4 h-4" />
            <span>
              {status === 'submitting' ? 'Sending confirmation...' : 'Send Deletion Confirmation Link'}
            </span>
          </button>
        </form>

        {status === 'sent' && (
          <div className="flex items-start gap-2 rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs font-medium text-emerald-800">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{message}</span>
          </div>
        )}
        {status === 'error' && (
          <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs font-medium text-rose-700">
            {message}
          </div>
        )}
      </div>

      {/* 2. Local Browser Data & Cookie Preferences */}
      <div className="space-y-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2.5 text-base font-extrabold text-slate-900">
            <span className="w-8 h-8 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700">
              <ShieldCheck className="w-4 h-4" />
            </span>
            <span>Clear Local Browser Storage</span>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            Your <strong>My Classes</strong> rosters, <strong>Lesson Pack</strong> selections, and preferences are stored only in your browser—never on our servers. Click below to clear them immediately.
          </p>
          <button
            type="button"
            onClick={handleClearLocalStorage}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-800 text-sm font-bold transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            <span>Clear Browser Storage Now</span>
          </button>
          {localCleared && (
            <p className="text-xs font-semibold text-emerald-700 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              <span>Local browser data cleared.</span>
            </p>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3">
          <div className="flex items-center gap-2.5 text-base font-extrabold text-slate-900">
            <span className="w-8 h-8 rounded-xl bg-[#F0F7F7] border border-[#cde0e0] flex items-center justify-center text-[#2E6B6B]">
              <Cookie className="w-4 h-4" />
            </span>
            <span>Cookie &amp; Ad Preferences</span>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            Change your choice between full analytics/ads or essential-only non-personalized ads anytime.
          </p>
          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event('kinderesl:open-cookie-settings'))}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F2B544] hover:bg-[#e5a635] text-slate-900 text-sm font-extrabold transition-colors"
          >
            <Cookie className="w-4 h-4" />
            <span>Open Cookie Preferences</span>
          </button>
        </div>
      </div>
    </div>
  );
}
