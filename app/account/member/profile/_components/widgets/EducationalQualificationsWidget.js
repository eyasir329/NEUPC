'use client';

import { GraduationCap, School, BookOpen } from 'lucide-react';
import {
  GlassCard,
  WidgetHeader,
  WidgetCount,
  WidgetEmpty,
  ItemCard,
} from './WidgetKit';

const getLevelIcon = (lvl) => {
  switch ((lvl || '').toLowerCase()) {
    case 'university':
      return <GraduationCap size={16} className="text-[#B6F36B]" />;
    case 'college':
      return <School size={16} className="text-sky-400" />;
    case 'school':
      return <BookOpen size={16} className="text-emerald-400" />;
    default:
      return <GraduationCap size={16} className="text-neutral-400" />;
  }
};

const getBadgeColor = (lvl) => {
  switch ((lvl || '').toLowerCase()) {
    case 'university':
      return 'bg-[#B6F36B]/10 text-[#B6F36B] border border-[#B6F36B]/20';
    case 'college':
      return 'bg-blue-500/10 text-blue-400 border border-blue-500/20';
    case 'school':
      return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20';
    default:
      return 'bg-neutral-500/10 text-neutral-400 border border-neutral-500/20';
  }
};

export function EducationalQualificationsWidget({ education }) {
  const list = education || [];

  return (
    <GlassCard
      padding=""
      className="relative overflow-hidden p-5 text-left sm:p-6"
      id="academic-affiliation-widget"
    >
      <div className="pointer-events-none absolute -top-10 -right-10 h-32 w-32 rounded-full bg-[#B6F36B]/8 blur-3xl" />
      <div className="relative">
        <WidgetHeader
          icon={GraduationCap}
          title="Academic Qualifications"
          right={list.length > 0 ? <WidgetCount>{list.length}</WidgetCount> : null}
        />

        {list.length > 0 ? (
          <div className="space-y-3">
            {list.map((item) => (
              <ItemCard key={item.id}>
                <div className="flex items-start gap-3.5">
                  <div className="mt-0.5 shrink-0 rounded-lg border border-white/[0.06] bg-[#0e0c12] p-2.5 transition-colors group-hover:border-[#B6F36B]/25">
                    {getLevelIcon(item.level)}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-md px-2 py-0.5 font-mono text-[11px] font-bold tracking-wide uppercase ${getBadgeColor(item.level)}`}
                      >
                        {item.level}
                      </span>
                      <span className="ml-auto font-mono text-xs font-bold text-neutral-400">
                        {item.period}
                      </span>
                    </div>

                    <h4 className="mt-2 text-base leading-snug font-bold text-neutral-100">
                      {item.institution}
                    </h4>

                    <p className="mt-1 text-sm leading-relaxed text-neutral-400">
                      {item.degree}
                    </p>

                    <span className="mt-2 inline-block rounded-md border border-sky-500/20 bg-sky-500/10 px-2 py-0.5 font-mono text-xs font-bold text-sky-300">
                      {item.result}
                    </span>
                  </div>
                </div>
              </ItemCard>
            ))}
          </div>
        ) : (
          <WidgetEmpty
            icon={GraduationCap}
            title="No education info added."
            hint="Your academic history will appear here."
          />
        )}
      </div>
    </GlassCard>
  );
}
