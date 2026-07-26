'use client';

import { useState } from 'react';
import { ArrowDownRight, Target } from 'lucide-react';
import { GlassCard, WidgetHeader } from './WidgetKit';

const MAX_PREVIEW_LENGTH = 260;

export function CareerObjectiveSidebarWidget({ careerObjective }) {
  const text = careerObjective?.trim() || '';
  const fallback = 'Add professional pursuits or academic focus.';
  const shouldCollapse = text.length > MAX_PREVIEW_LENGTH;
  const [expanded, setExpanded] = useState(false);
  const visibleText =
    shouldCollapse && !expanded
      ? `${text.slice(0, MAX_PREVIEW_LENGTH).trimEnd()}…`
      : text || fallback;

  return (
    <GlassCard
      padding=""
      className="relative overflow-hidden border-white/[0.08] bg-[#0c0d11] p-5 text-left sm:p-6"
      id="career-objective-sidebar-widget"
    >
      <div className="pointer-events-none absolute -top-16 -right-16 h-40 w-40 rounded-full bg-[#B6F36B]/[0.06] blur-3xl" />
      <div className="relative">
        <WidgetHeader
          icon={Target}
          title="Career focus"
          right={
            <span className="font-mono text-[11px] font-medium tracking-wide text-neutral-600">
              ABOUT
            </span>
          }
        />

        <div className="relative rounded-xl border border-[#B6F36B]/15 bg-[#B6F36B]/[0.035] px-4 py-4">
          <span className="absolute -top-3 left-4 bg-[#0c0d11] px-1.5 font-serif text-2xl leading-none text-[#B6F36B]/60">
            “
          </span>
          <p className="text-sm leading-6 text-neutral-300">{visibleText}</p>
          <div className="mt-3 flex items-center justify-between gap-3 border-t border-white/[0.06] pt-3">
            <span className="font-mono text-[11px] tracking-wide text-neutral-600">
              {text ? `${text.length} characters` : 'Not provided'}
            </span>
            {shouldCollapse && (
              <button
                type="button"
                onClick={() => setExpanded((current) => !current)}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 font-mono text-[11px] font-semibold text-[#B6F36B] transition hover:bg-[#B6F36B]/10 focus-visible:ring-1 focus-visible:ring-[#B6F36B]/60 focus-visible:outline-none"
              >
                {expanded ? 'Show less' : 'Read more'}
                <ArrowDownRight
                  size={11}
                  className={expanded ? 'rotate-180' : ''}
                />
              </button>
            )}
          </div>
        </div>
      </div>
    </GlassCard>
  );
}
