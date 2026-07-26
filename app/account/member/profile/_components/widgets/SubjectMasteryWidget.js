'use client';

import { BookOpen } from 'lucide-react';
import { GlassCard, WidgetHeader, WidgetCount, WidgetEmpty } from './WidgetKit';

function getSubjectColorBlock(color) {
  switch (color) {
    case 'emerald':
      return 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.3)]';
    case 'sky':
      return 'bg-sky-500 shadow-[0_0_8px_rgba(14,165,233,0.3)]';
    case 'amber':
      return 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.3)]';
    case 'rose':
      return 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.3)]';
    case 'indigo':
      return 'bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.3)]';
    case 'purple':
      return 'bg-[#B6F36B] shadow-[0_0_8px_rgba(182,243,107,0.3)]';
    default:
      return 'bg-emerald-500';
  }
}

function getSubjectProgressTextColor(color) {
  switch (color) {
    case 'emerald':
      return 'text-emerald-400';
    case 'sky':
      return 'text-sky-400';
    case 'amber':
      return 'text-amber-400';
    case 'rose':
      return 'text-rose-400';
    case 'indigo':
      return 'text-indigo-400';
    case 'purple':
      return 'text-[#B6F36B]';
    default:
      return 'text-emerald-400';
  }
}

export function SubjectMasteryWidget({ subjectProgress }) {
  const subjects = subjectProgress || [];

  return (
    <GlassCard
      padding=""
      className="flex h-full flex-col p-5 text-left sm:p-6"
      id="subject-mastery-widget"
    >
      <WidgetHeader
        icon={BookOpen}
        title="Subject Mastery"
        right={
          subjects.length > 0 ? (
            <WidgetCount>{subjects.length} subjects</WidgetCount>
          ) : null
        }
      />

      {subjects.length > 0 ? (
        // Now a full-width row, so the bars flow into as many columns as fit
        // rather than running as one long single-column list.
        <div className="fluid-grid fluid-grid-sm">
          {subjects.map((sub) => (
            // `justify-between` keeps every bar flush with the bottom of its
            // cell, so they stay aligned across the row even when one name
            // wraps to two lines and its neighbours do not.
            <div key={sub.id} className="flex flex-col justify-between gap-2">
              <div className="flex items-start justify-between gap-3">
                {/* Wraps, not truncates — the multi-column layout makes each
                    track narrow enough to clip names like "Database
                    Management Systems". */}
                <span className="min-w-0 text-sm leading-snug font-semibold text-neutral-200">
                  {sub.name}
                </span>
                <span
                  className={`shrink-0 font-mono text-sm font-bold ${getSubjectProgressTextColor(sub.color)}`}
                >
                  {sub.percentage}%
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full border border-white/[0.04] bg-[#110f15]">
                <div
                  className={`h-full rounded-full transition-all duration-700 ${getSubjectColorBlock(sub.color)}`}
                  style={{ width: `${sub.percentage}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <WidgetEmpty
          icon={BookOpen}
          title="No subjects logged."
          hint="Course progress will appear here."
        />
      )}
    </GlassCard>
  );
}
