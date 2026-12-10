'use client';

import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { useFeedback } from '@/context/FeedbackContext';
import { FeedbackForm } from '@/components/FeedbackForm';

export function FeedbackModal() {
  const { isOpen, pagePath, pageContext, closeFeedback } = useFeedback();

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeFeedback();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, closeFeedback]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Help Us Make KinderESL Better"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeFeedback();
      }}
    >
      <div className="relative w-full sm:max-w-lg bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl border border-slate-200/80 p-5 sm:p-6 max-h-[92vh] overflow-y-auto">
        <button
          type="button"
          onClick={closeFeedback}
          aria-label="Close feedback dialog"
          className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <FeedbackForm
          initialPagePath={pagePath}
          initialPageContext={pageContext}
          showHeader
          autoFocus
          onClose={closeFeedback}
        />
      </div>
    </div>
  );
}
