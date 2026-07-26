'use client';

import { Briefcase, Calendar, MapPin } from 'lucide-react';
import {
  GlassCard,
  WidgetHeader,
  WidgetCount,
  WidgetEmpty,
  ItemCard,
  Meta,
} from './WidgetKit';

function getJobTypeClass(type) {
  switch ((type || '').toLowerCase()) {
    case 'internship':
      return 'bg-[#B6F36B]/10 text-[#B6F36B] border border-[#B6F36B]/20';
    case 'full-time':
      return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20';
    case 'part-time':
      return 'bg-sky-500/10 text-sky-400 border border-sky-500/20';
    default:
      return 'bg-neutral-500/10 text-neutral-400 border border-neutral-500/20';
  }
}

export function WorkExperienceWidget({ items }) {
  const list = items || [];

  return (
    <GlassCard
      padding=""
      className="relative flex flex-col overflow-hidden p-5 text-left sm:p-6"
      id="work-experience-widget"
    >
      <div className="pointer-events-none absolute -top-12 -right-12 h-36 w-36 rounded-full bg-sky-500/8 blur-3xl" />
      <div className="relative">
        <WidgetHeader
          icon={Briefcase}
          title="Professional Experience"
          right={list.length > 0 ? <WidgetCount>{list.length}</WidgetCount> : null}
        />

        {list.length > 0 ? (
          <div className="fluid-grid fluid-grid-lg">
            {list.map((item) => (
              <ItemCard key={item.id} className="flex flex-col">
                <div className="flex items-start gap-3.5">
                  <span className="mt-0.5 shrink-0 rounded-lg border border-white/[0.06] bg-neutral-950 p-2.5 transition-colors group-hover:border-[#B6F36B]/25">
                    <Briefcase size={15} className="text-[#B6F36B]" />
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-md px-2 py-0.5 font-mono text-[11px] font-bold uppercase ${getJobTypeClass(item.type)}`}
                      >
                        {item.type}
                      </span>
                      <span className="text-sm font-bold text-neutral-200">
                        {item.company}
                      </span>
                    </div>

                    <h4 className="text-base leading-snug font-bold text-neutral-100">
                      {item.role}
                    </h4>

                    <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
                      <Meta icon={Calendar}>
                        {item.startDate} — {item.endDate || 'Present'}
                      </Meta>
                      {item.location && <Meta icon={MapPin}>{item.location}</Meta>}
                    </div>

                    <ul className="mt-3 space-y-1.5">
                      {item.description.map((desc, index) => (
                        <li key={index} className="flex items-start gap-2">
                          <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#B6F36B]/60" />
                          <span className="text-sm leading-relaxed text-neutral-300">
                            {desc}
                          </span>
                        </li>
                      ))}
                    </ul>

                    {item.skills && item.skills.length > 0 && (
                      <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-white/[0.05] pt-3">
                        {item.skills.map((skill) => (
                          <span
                            key={skill}
                            className="rounded-md border border-[#B6F36B]/15 bg-[#B6F36B]/8 px-2 py-0.5 font-mono text-[11px] font-bold text-[#B6F36B]"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </ItemCard>
            ))}
          </div>
        ) : (
          <WidgetEmpty
            icon={Briefcase}
            title="No work experience logged."
            hint="Internships and roles you add will appear here."
          />
        )}
      </div>
    </GlassCard>
  );
}
