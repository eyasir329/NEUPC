'use client';

import { Trophy } from 'lucide-react';
import {
  GlassCard,
  WidgetHeader,
  WidgetCount,
  WidgetEmpty,
  ItemCard,
  Meta,
} from './WidgetKit';

export function AchievementsWidget({ achievements }) {
  const list = achievements || [];

  return (
    <GlassCard
      padding=""
      className="relative flex h-full flex-col overflow-hidden p-5 text-left sm:p-6"
      id="achievements-widget"
    >
      <div className="pointer-events-none absolute -top-10 -right-10 h-32 w-32 rounded-full bg-violet-500/8 blur-3xl" />
      <div className="relative">
        <WidgetHeader
          icon={Trophy}
          title="Achievements"
          right={list.length > 0 ? <WidgetCount>{list.length}</WidgetCount> : null}
        />

        {list.length > 0 ? (
          <div className="fluid-grid fluid-grid-sm">
            {list.map((ach) => (
              <ItemCard key={ach.id}>
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 shrink-0 rounded-lg border border-[#B6F36B]/20 bg-[#B6F36B]/10 p-2 text-[#B6F36B]">
                    <Trophy size={15} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h5 className="text-base leading-snug font-bold text-neutral-100">
                      {ach.title}
                    </h5>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
                      <Meta>{ach.issuer}</Meta>
                      <span className="text-neutral-700">•</span>
                      <Meta className="text-[#B6F36B]/90">{ach.date}</Meta>
                    </div>
                    {ach.description && (
                      <p className="mt-2 text-sm leading-relaxed text-neutral-400">
                        {ach.description}
                      </p>
                    )}
                  </div>
                </div>
              </ItemCard>
            ))}
          </div>
        ) : (
          <WidgetEmpty
            icon={Trophy}
            title="No achievement records found."
            hint="Awards and verified honors will appear here."
          />
        )}
      </div>
    </GlassCard>
  );
}
