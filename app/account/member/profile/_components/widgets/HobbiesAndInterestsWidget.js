'use client';

import { Heart, Compass } from 'lucide-react';
import { GlassCard, WidgetHeader, WidgetCount } from './WidgetKit';

export function HobbiesAndInterestsWidget({ hobbies, areasOfInterest }) {
  const hobbiesList = hobbies || [];
  const interestsList = areasOfInterest || [];

  return (
    <GlassCard
      padding=""
      className="relative overflow-hidden p-5 sm:p-6"
      id="hobbies-and-interests-sidebar-widget"
    >
      <div className="pointer-events-none absolute -bottom-12 -left-12 h-32 w-32 rounded-full bg-pink-500/8 blur-3xl" />
      <div className="relative space-y-6">
        <div>
          <WidgetHeader
            icon={Compass}
            title="Areas of Interest"
            accent="sky"
            right={
              interestsList.length > 0 ? (
                <WidgetCount accent="sky">{interestsList.length}</WidgetCount>
              ) : null
            }
          />
          {interestsList.length > 0 ? (
            <div className="flex flex-wrap gap-2" id="interests-sidebar-list">
              {interestsList.map((interest) => (
                <span
                  key={interest}
                  className="rounded-lg border border-sky-500/20 bg-sky-500/10 px-3 py-1.5 font-mono text-xs font-bold tracking-wide text-sky-300 transition hover:border-sky-500/40 hover:bg-sky-500/20"
                >
                  {interest}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-sm text-neutral-500">No interest tags added yet.</p>
          )}
        </div>

        <div>
          <WidgetHeader
            icon={Heart}
            title="Hobbies & Passions"
            accent="pink"
            right={
              hobbiesList.length > 0 ? (
                <WidgetCount accent="pink">{hobbiesList.length}</WidgetCount>
              ) : null
            }
          />
          {hobbiesList.length > 0 ? (
            <div className="flex flex-wrap gap-2" id="hobbies-sidebar-list">
              {hobbiesList.map((hobby, index) => (
                <span
                  key={index}
                  className="rounded-lg border border-pink-500/20 bg-pink-500/10 px-3 py-1.5 text-xs font-semibold text-pink-200 transition hover:border-pink-500/40 hover:bg-pink-500/20"
                >
                  {hobby}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-sm text-neutral-500">No hobbies listed.</p>
          )}
        </div>
      </div>
    </GlassCard>
  );
}
