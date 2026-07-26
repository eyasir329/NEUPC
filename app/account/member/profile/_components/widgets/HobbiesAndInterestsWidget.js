'use client';

import { Compass, Heart } from 'lucide-react';
import { GlassCard, WidgetHeader } from './WidgetKit';

const PRETTY_LABELS = {
  'competitive-programming': 'Competitive Programming',
  'ai-ml': 'AI / ML',
  llm: 'LLM',
  'full-stack-web-development': 'Full-Stack Web',
  'distributed-systems': 'Distributed Systems',
  'cloud-infrastructure': 'Cloud Infrastructure',
};

function labelize(value) {
  if (!value) return '';
  const key = String(value).toLowerCase().trim();
  return PRETTY_LABELS[key] || value;
}

export function HobbiesAndInterestsWidget({ hobbies, areasOfInterest }) {
  const hobbiesList = (hobbies || []).map(labelize);
  const interestsList = (areasOfInterest || []).map(labelize);

  return (
    <GlassCard
      padding=""
      className="relative overflow-hidden border-white/[0.08] bg-[#0c0d11] p-5 text-left sm:p-6"
      id="hobbies-and-interests-sidebar-widget"
    >
      <div className="pointer-events-none absolute -bottom-16 -left-16 h-40 w-40 rounded-full bg-pink-500/[0.06] blur-3xl" />

      <div className="relative">
        <WidgetHeader
          icon={Heart}
          title="Interests"
          right={
            <span className="font-mono text-[11px] tracking-wide text-neutral-600">
              PERSONAL
            </span>
          }
        />

        {/* Areas of interest block */}
        <section className="mb-5">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-md border border-sky-500/20 bg-sky-500/10 text-sky-300">
                <Compass size={11} />
              </span>
              <span className="font-mono text-[11px] font-bold tracking-[0.14em] text-neutral-500 uppercase">
                Focus areas
              </span>
            </div>
            <span className="rounded-md border border-sky-500/20 bg-sky-500/10 px-2 py-0.5 font-mono text-[11px] font-bold text-sky-300 tabular-nums">
              {interestsList.length}
            </span>
          </div>
          {interestsList.length > 0 ? (
            <div className="flex flex-wrap gap-1.5" id="interests-sidebar-list">
              {interestsList.map((interest) => (
                <span
                  key={interest}
                  className="inline-flex items-center rounded-md border border-sky-500/20 bg-sky-500/[0.06] px-2.5 py-1 font-mono text-[11px] font-semibold tracking-wide text-sky-300 transition hover:border-sky-500/45 hover:bg-sky-500/15"
                >
                  {interest}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-sm text-neutral-500">
              No focus areas listed yet.
            </p>
          )}
        </section>

        {/* Hobbies block */}
        <section>
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-md border border-pink-500/20 bg-pink-500/10 text-pink-300">
                <Heart size={11} />
              </span>
              <span className="font-mono text-[11px] font-bold tracking-[0.14em] text-neutral-500 uppercase">
                Hobbies
              </span>
            </div>
            <span className="rounded-md border border-pink-500/20 bg-pink-500/10 px-2 py-0.5 font-mono text-[11px] font-bold text-pink-300 tabular-nums">
              {hobbiesList.length}
            </span>
          </div>
          {hobbiesList.length > 0 ? (
            <div className="flex flex-wrap gap-1.5" id="hobbies-sidebar-list">
              {hobbiesList.map((hobby) => (
                <span
                  key={hobby}
                  className="inline-flex items-center rounded-md border border-pink-500/20 bg-pink-500/[0.06] px-2.5 py-1 text-xs font-semibold text-pink-200 transition hover:border-pink-500/45 hover:bg-pink-500/15"
                >
                  {hobby}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-sm text-neutral-500">No hobbies listed yet.</p>
          )}
        </section>
      </div>
    </GlassCard>
  );
}
