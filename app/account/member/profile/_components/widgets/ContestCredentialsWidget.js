'use client';

import { Award } from 'lucide-react';
import {
  GlassCard,
  WidgetHeader,
  WidgetCount,
  WidgetEmpty,
  ItemCard,
  Meta,
} from './WidgetKit';

export function ContestCredentialsWidget({ contests }) {
  const list = contests || [];

  return (
    <GlassCard
      padding=""
      className="relative flex h-full flex-col overflow-hidden p-5 text-left sm:p-6"
      id="contest-credentials-widget"
    >
      <div className="pointer-events-none absolute -top-10 -right-10 h-32 w-32 rounded-full bg-amber-500/8 blur-3xl" />
      <div className="relative">
        <WidgetHeader
          icon={Award}
          title="Contest Credentials"
          right={
            list.length > 0 ? <WidgetCount>{list.length} best</WidgetCount> : null
          }
        />

        {list.length > 0 ? (
          <div className="fluid-grid">
            {list.map((c) => (
              <ItemCard key={c.id}>
                <div className="text-base leading-snug font-bold text-neutral-100">
                  {c.name}
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                  <Meta className="uppercase">{c.host}</Meta>
                </div>

                <div className="mt-3 flex flex-wrap items-end gap-x-5 gap-y-2 border-t border-white/[0.06] pt-3">
                  <div>
                    <span className="block font-mono text-[11px] font-bold tracking-wider text-neutral-500 uppercase">
                      Rank
                    </span>
                    <span className="font-mono text-base font-bold text-neutral-100">
                      {c.rank}
                    </span>
                  </div>
                  {c.rating && (
                    <div>
                      <span className="block font-mono text-[11px] font-bold tracking-wider text-neutral-500 uppercase">
                        Delta
                      </span>
                      <span
                        className={`font-mono text-base font-bold ${
                          c.rating.startsWith('-')
                            ? 'text-rose-400'
                            : 'text-emerald-400'
                        }`}
                      >
                        {c.rating}
                      </span>
                    </div>
                  )}
                </div>
              </ItemCard>
            ))}
          </div>
        ) : (
          <WidgetEmpty
            icon={Award}
            title="No contest milestones logged."
            hint="Your best contest results will appear here."
          />
        )}
      </div>
    </GlassCard>
  );
}
