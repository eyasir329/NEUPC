'use client';

import { GraduationCap, School, BookOpen, Calendar } from 'lucide-react';
import { GlassCard, WidgetHeader, WidgetEmpty } from './WidgetKit';

const LEVEL_STYLES = {
  university: {
    icon: GraduationCap,
    accent: 'text-[#B6F36B]',
    accentOn: 'border-[#B6F36B]/30 bg-[#B6F36B]/10',
    accentText: 'text-[#B6F36B]',
    row: 'border-[#B6F36B]/40',
    label: 'University',
  },
  college: {
    icon: School,
    accent: 'text-sky-400',
    accentOn: 'border-sky-500/30 bg-sky-500/10',
    accentText: 'text-sky-300',
    row: 'border-sky-500/40',
    label: 'College',
  },
  school: {
    icon: BookOpen,
    accent: 'text-emerald-400',
    accentOn: 'border-emerald-500/30 bg-emerald-500/10',
    accentText: 'text-emerald-300',
    row: 'border-emerald-500/40',
    label: 'School',
  },
  default: {
    icon: GraduationCap,
    accent: 'text-neutral-400',
    accentOn: 'border-white/[0.08] bg-white/[0.05]',
    accentText: 'text-neutral-300',
    row: 'border-white/[0.14]',
    label: 'Other',
  },
};

function getLevelStyle(level) {
  return LEVEL_STYLES[(level || '').toLowerCase()] || LEVEL_STYLES.default;
}

export function EducationalQualificationsWidget({ education }) {
  const list = (education || []).slice().sort((a, b) => {
    const order = { university: 0, college: 1, school: 2 };
    const aKey = (a.level || '').toLowerCase();
    const bKey = (b.level || '').toLowerCase();
    return (order[aKey] ?? 3) - (order[bKey] ?? 3);
  });

  return (
    <GlassCard
      padding=""
      className="relative overflow-hidden border-white/[0.08] bg-[#0c0d11] p-5 text-left sm:p-6"
      id="academic-affiliation-widget"
    >
      <div className="pointer-events-none absolute -top-16 -right-16 h-40 w-40 rounded-full bg-[#B6F36B]/[0.06] blur-3xl" />
      <div className="relative">
        <WidgetHeader
          icon={GraduationCap}
          title="Academic history"
          right={
            <span className="font-mono text-[11px] tracking-wide text-neutral-600">
              EDUCATION
            </span>
          }
        />

        {list.length > 0 ? (
          <ol
            className="relative space-y-4 pl-6"
            id="academic-affiliation-list"
          >
            <span
              aria-hidden
              className="absolute top-1 bottom-1 left-[7px] w-px bg-gradient-to-b from-[#B6F36B]/50 via-sky-400/40 to-emerald-400/30"
            />
            {list.map((item) => {
              const style = getLevelStyle(item.level);
              const Icon = style.icon;
              return (
                <li key={item.id} className="relative">
                  <span
                    className={`absolute top-1.5 -left-6 inline-flex h-4 w-4 items-center justify-center rounded-full border-2 border-[#0c0d11] ${style.accentOn} ${style.accent}`}
                  >
                    <Icon size={9} />
                  </span>

                  <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-3.5 transition-colors hover:border-white/[0.14] hover:bg-white/[0.04]">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-[11px] font-bold tracking-[0.08em] uppercase ${style.accentOn} ${style.accentText}`}
                      >
                        {style.label}
                      </span>
                      {item.period && (
                        <span className="ml-auto inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-neutral-500">
                          <Calendar size={10} />
                          {item.period}
                        </span>
                      )}
                    </div>

                    <h4 className="mt-2 text-sm leading-snug font-bold text-neutral-100">
                      {item.institution}
                    </h4>

                    {item.degree && (
                      <p className="mt-1 text-xs leading-5 text-neutral-400">
                        {item.degree}
                      </p>
                    )}

                    {item.result && (
                      <span className="mt-2.5 inline-flex items-center gap-1.5 rounded-md border border-sky-500/20 bg-sky-500/10 px-2 py-0.5 font-mono text-[11px] font-bold text-sky-300">
                        <span className="h-1 w-1 rounded-full bg-sky-300" />
                        {item.result}
                      </span>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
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
