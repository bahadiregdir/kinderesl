import React from 'react';
import Link from 'next/link';
import type { HubLongIntro } from '@/data/hub-long-intros';
import { BookOpen, Lightbulb, Calendar, ArrowRight } from 'lucide-react';

interface HubLongIntroSectionProps {
  title: string;
  intro: HubLongIntro;
}

export function HubLongIntroSection({ title, intro }: HubLongIntroSectionProps) {
  return (
    <section className="p-6 sm:p-8 rounded-2xl bg-[#FAF8F3] border border-[#e5dec9] space-y-6">
      <div className="space-y-2">
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 font-heading flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-[#2E6B6B]" />
          <span>Teaching {title} in Preschool &amp; ESL</span>
        </h2>
        <p className="text-sm text-slate-700 leading-relaxed">
          {intro.whatChildrenLearn}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-5 rounded-xl bg-white border border-slate-200/80 space-y-3">
          <h3 className="text-sm font-bold text-slate-900 font-heading flex items-center gap-1.5">
            <Lightbulb className="w-4 h-4 text-[#F2B544]" />
            <span>3 Circle-Time Ideas</span>
          </h3>
          <ul className="space-y-2 text-xs sm:text-sm text-slate-700 leading-relaxed list-disc pl-5">
            {intro.circleTimeIdeas.map((idea, idx) => (
              <li key={idx}>{idea}</li>
            ))}
          </ul>
        </div>

        <div className="p-5 rounded-xl bg-white border border-slate-200/80 space-y-4">
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-slate-900 font-heading">
              Core Vocabulary Focus
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {intro.vocabularyList.map((word) => (
                <span
                  key={word}
                  className="px-2.5 py-1 rounded-full bg-[#F0F7F7] border border-[#d0e3e3] text-xs font-semibold text-[#2E6B6B]"
                >
                  {word}
                </span>
              ))}
            </div>
          </div>

          <div className="space-y-1.5 pt-2 border-t border-slate-100">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#2E6B6B]" />
              <span>How It Fits in the Preschool Year</span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              {intro.yearFit}
            </p>
          </div>

          <Link
            href={`/guides/${intro.guideSlug}`}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2E6B6B] hover:underline"
          >
            <span>Read {intro.guideLabel}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
