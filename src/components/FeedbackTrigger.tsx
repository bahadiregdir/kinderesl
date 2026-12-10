'use client';

import React from 'react';
import { MessageSquareHeart } from 'lucide-react';
import { useFeedback } from '@/context/FeedbackContext';

interface FeedbackTriggerProps {
  pagePath?: string;
  pageContext?: string;
  label?: string;
  className?: string;
}

export function FeedbackTrigger({
  pagePath,
  pageContext,
  label = 'Share feedback on this page',
  className = '',
}: FeedbackTriggerProps) {
  const { openFeedback } = useFeedback();

  return (
    <button
      type="button"
      onClick={() => openFeedback({ pagePath, pageContext })}
      className={`inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#2E6B6B] transition-colors ${className}`}
    >
      <MessageSquareHeart className="w-3.5 h-3.5" />
      <span>{label}</span>
    </button>
  );
}
