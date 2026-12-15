'use client';

import React, { useEffect, useState } from 'react';
import { CheckCircle2, Loader2, MessageSquareHeart, Send, X } from 'lucide-react';

interface FeedbackFormProps {
  initialPagePath?: string;
  initialPageContext?: string;
  showHeader?: boolean;
  headingAs?: 'h1' | 'h2';
  onSuccess?: () => void;
  onClose?: () => void;
  autoFocus?: boolean;
}

export function FeedbackForm({
  initialPagePath = '/',
  initialPageContext = '',
  showHeader = true,
  headingAs = 'h2',
  onSuccess,
  onClose,
  autoFocus = false,
}: FeedbackFormProps) {
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState('');
  const [honeypot, setHoneypot] = useState(''); // honeypot
  const [includeContext, setIncludeContext] = useState(Boolean(initialPageContext || initialPagePath));
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    setIncludeContext(Boolean(initialPageContext || initialPagePath));
  }, [initialPagePath, initialPageContext]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const trimmed = message.trim();
    if (trimmed.length < 3) {
      setError('Please write a short note before sending.');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          email: email.trim() || undefined,
          pagePath: includeContext ? initialPagePath : null,
          pageContext: includeContext ? initialPageContext : null,
          ke_hp_check: honeypot,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error || 'Something went wrong. Please try again.');
        return;
      }

      setSubmitted(true);
      setMessage('');
      onSuccess?.();
    } catch {
      setError('Network error. Please check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="text-center py-6 px-2 space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-6 h-6" />
        </div>
        <div className="space-y-1.5">
          <h3 className="text-lg font-extrabold text-slate-900">
            Thank you for sharing your thoughts!
          </h3>
          <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
            We read every note from teachers and parents. Your feedback helps us make KinderESL better for everyone.
          </p>
        </div>
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => setSubmitted(false)}
            className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
          >
            Send Another Note
          </button>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-[#2E6B6B] text-white text-xs font-bold hover:bg-[#245656] transition-colors"
            >
              Done
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5" noValidate>
      {showHeader && (
        <div className="space-y-2 pr-6 sm:pr-0">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 border border-teal-200/80 text-[#2E6B6B] text-[11px] font-bold">
            <MessageSquareHeart className="w-3.5 h-3.5" />
            <span>Teacher &amp; Visitor Feedback</span>
          </div>
          {headingAs === 'h1' ? (
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight leading-snug">
              Help Us Make KinderESL Better!
            </h1>
          ) : (
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight leading-snug">
              Help Us Make KinderESL Better!
            </h2>
          )}
          <p className="text-[13px] sm:text-sm text-slate-600 leading-relaxed">
            Have an idea, suggestion, or something you&apos;d like to share? We&apos;d love to hear from you! Your feedback helps us make KinderESL more useful for teachers and young learners.
          </p>
        </div>
      )}

      {/* Honeypot */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="feedback-hp">Leave this blank</label>
        <input
          id="feedback-hp"
          type="text"
          name="ke_hp_check"
          tabIndex={-1}
          autoComplete="off"
          data-lpignore="true"
          data-1p-ignore="true"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="feedback-message" className="block text-xs font-bold text-slate-700">
          Your thoughts
        </label>
        <textarea
          id="feedback-message"
          rows={5}
          maxLength={4000}
          autoFocus={autoFocus}
          value={message}
          onChange={(e) => {
            setMessage(e.target.value);
            if (error) setError(null);
          }}
          placeholder={
            'Write whatever you like...\n• What did you like?\n• What could be better?\n• Is there something you wish we had?\n• Did something not work as expected?'
          }
          className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 focus:bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2E6B6B]/25 focus:border-[#2E6B6B] resize-y min-h-[140px] leading-relaxed transition-colors"
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="feedback-email" className="block text-xs font-bold text-slate-700">
          Email <span className="font-normal text-slate-400">(optional, only if you&apos;d like a reply)</span>
        </label>
        <input
          id="feedback-email"
          type="email"
          maxLength={200}
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (error) setError(null);
          }}
          placeholder="you@school.org"
          className="w-full rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2E6B6B]/25 focus:border-[#2E6B6B] transition-colors"
        />
      </div>

      {(initialPageContext || initialPagePath) && initialPagePath !== '/feedback' && (
        <div className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 border border-slate-200/80 px-3 py-2 text-xs text-slate-600">
          {includeContext ? (
            <>
              <span className="truncate">
                <span className="text-slate-400">Page context:</span>{' '}
                <strong className="font-semibold text-slate-700">
                  {initialPageContext || initialPagePath}
                </strong>
              </span>
              <button
                type="button"
                onClick={() => setIncludeContext(false)}
                className="shrink-0 inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-slate-700"
                title="Send as general feedback instead"
              >
                <X className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            </>
          ) : (
            <div className="flex items-center justify-between w-full">
              <span className="text-slate-500">Sending as general website feedback</span>
              <button
                type="button"
                onClick={() => setIncludeContext(true)}
                className="text-[11px] font-semibold text-[#2E6B6B] hover:underline"
              >
                Include this page
              </button>
            </div>
          )}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-medium text-red-700"
        >
          {error}
        </div>
      )}

      <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3 pt-1">
        <span className="text-[11px] text-slate-400 text-center sm:text-left">
          Anonymous &amp; private. No account needed.
        </span>
        <button
          type="submit"
          disabled={submitting}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 sm:py-2.5 rounded-xl bg-[#2E6B6B] text-white text-sm font-bold shadow-sm hover:bg-[#245656] disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
        >
          {submitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Sending...</span>
            </>
          ) : (
            <>
              <Send className="w-4 h-4" />
              <span>Send Feedback</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
