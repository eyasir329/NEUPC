'use client';

import { Target } from 'lucide-react';
import { GlassCard, WidgetHeader } from './WidgetKit';

export function CareerObjectiveSidebarWidget({ careerObjective }) {
  return (
    <GlassCard
      padding=""
      className="relative overflow-hidden p-5 sm:p-6"
      id="career-objective-sidebar-widget"
    >
      <div className="pointer-events-none absolute -top-12 -right-12 h-36 w-36 rounded-full bg-[#B6F36B]/8 blur-3xl" />
      <div className="relative">
        <WidgetHeader icon={Target} title="Career Objective" />
        <p className="text-sm leading-relaxed whitespace-pre-wrap text-neutral-300">
          {careerObjective || 'Add professional pursuits or academic focus.'}
        </p>
      </div>
    </GlassCard>
  );
}
