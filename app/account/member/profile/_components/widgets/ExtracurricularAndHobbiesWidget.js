'use client';

import { Award, Sparkles } from 'lucide-react';
import {
  GlassCard,
  WidgetHeader,
  WidgetCount,
  WidgetEmpty,
  ItemCard,
} from './WidgetKit';

export function ExtracurricularAndHobbiesWidget({ extracurriculars }) {
  const list = extracurriculars || [];

  return (
    <GlassCard
      padding=""
      className="relative flex flex-col overflow-hidden p-5 text-left sm:p-6"
      id="extracurriculars-card"
    >
      <div className="pointer-events-none absolute -top-10 -right-10 h-32 w-32 rounded-full bg-pink-500/8 blur-3xl" />
      <div className="relative">
        <WidgetHeader
          icon={Award}
          title="Co-Curricular & Extracurricular"
          right={list.length > 0 ? <WidgetCount>{list.length}</WidgetCount> : null}
        />

        {list.length > 0 ? (
          <div className="fluid-grid fluid-grid-lg">
            {list.map((activity, index) => (
              <ItemCard key={index}>
                <div className="flex items-start gap-3.5">
                  <span className="mt-0.5 shrink-0 rounded-lg border border-white/[0.06] bg-[#0e0c12] p-2.5 transition-colors group-hover:border-[#B6F36B]/25">
                    <Sparkles size={15} className="text-[#B6F36B] opacity-80" />
                  </span>
                  <p className="min-w-0 flex-1 text-sm leading-relaxed whitespace-pre-wrap text-neutral-300">
                    {activity}
                  </p>
                </div>
              </ItemCard>
            ))}
          </div>
        ) : (
          <WidgetEmpty
            icon={Award}
            title="No activities added."
            hint="Add volunteer or club activities to enrich your profile."
          />
        )}
      </div>
    </GlassCard>
  );
}