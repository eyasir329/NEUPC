'use client';

import {
  BookOpen,
  Calendar,
  User,
  Link as LinkIcon,
  ExternalLink,
  Sparkles,
} from 'lucide-react';
import {
  GlassCard,
  WidgetHeader,
  WidgetCount,
  WidgetEmpty,
  ItemCard,
  Meta,
} from './WidgetKit';

function getStatusBadgeClass(status) {
  switch (status) {
    case 'Published':
      return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20';
    case 'Accepted':
      return 'bg-[#B6F36B]/10 text-[#B6F36B] border border-[#B6F36B]/20';
    case 'Under Review':
      return 'bg-amber-500/10 text-amber-400 border border-amber-500/20';
    default:
      return 'bg-neutral-500/10 text-neutral-400 border border-neutral-500/20';
  }
}

export function ResearchAndPublicationsWidget({ research, publications }) {
  const researchList = research || [];
  const publicationsList = publications || [];

  return (
    <div
      className="fluid-pair fluid-pair-weighted text-left"
      id="research-and-publications"
    >
      <GlassCard
        padding=""
        className="relative flex min-w-0 flex-col overflow-hidden p-5 sm:p-6"
        id="research-exp-card"
      >
        <div className="pointer-events-none absolute -top-10 -right-10 h-32 w-32 rounded-full bg-violet-500/8 blur-3xl" />
        <div className="relative">
          <WidgetHeader
            icon={Sparkles}
            title="Research Experience"
            right={
              researchList.length > 0 ? (
                <WidgetCount>{researchList.length}</WidgetCount>
              ) : null
            }
          />

          {researchList.length > 0 ? (
            <div className="space-y-4">
              {researchList.map((item) => (
                <ItemCard key={item.id}>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-lg border border-[#B6F36B]/20 bg-[#B6F36B]/10 px-2.5 py-0.5 font-mono text-xs font-bold text-[#B6F36B]">
                      {item.institution}
                    </span>
                    <Meta icon={Calendar} className="ml-auto">
                      {item.startDate} — {item.endDate || 'Present'}
                    </Meta>
                  </div>

                  <h4 className="mt-2.5 text-base leading-snug font-bold text-neutral-100">
                    {item.role}
                  </h4>

                  {item.supervisor && (
                    <div className="mt-1.5 flex items-center gap-1.5 text-sm text-neutral-400">
                      <User size={13} className="shrink-0 text-[#B6F36B]" />
                      <span>
                        Faculty Advisor:{' '}
                        <strong className="font-semibold text-neutral-200">
                          {item.supervisor}
                        </strong>
                      </span>
                    </div>
                  )}

                  <ul className="mt-3 space-y-1.5">
                    {item.description.map((point, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#B6F36B]/70" />
                        <span className="text-sm leading-relaxed text-neutral-300">
                          {point}
                        </span>
                      </li>
                    ))}
                  </ul>

                  {item.skills && item.skills.length > 0 && (
                    <div className="mt-3.5 flex flex-wrap items-center gap-1.5 border-t border-white/[0.06] pt-3">
                      {item.skills.map((skill) => (
                        <span
                          key={skill}
                          className="rounded-md border border-sky-500/15 bg-sky-500/8 px-2 py-0.5 font-mono text-[11px] font-bold text-sky-300"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}
                </ItemCard>
              ))}
            </div>
          ) : (
            <WidgetEmpty
              icon={Sparkles}
              title="No research experience added."
              hint="University labs and active research projects go here."
            />
          )}
        </div>
      </GlassCard>

      <GlassCard
        padding=""
        className="relative flex min-w-0 flex-col overflow-hidden p-5 sm:p-6"
        id="publications-card"
      >
        <div className="pointer-events-none absolute -top-10 -right-10 h-32 w-32 rounded-full bg-[#B6F36B]/8 blur-3xl" />
        <div className="relative">
          <WidgetHeader
            icon={BookOpen}
            title="Publications & Papers"
            right={
              publicationsList.length > 0 ? (
                <WidgetCount>{publicationsList.length}</WidgetCount>
              ) : null
            }
          />

          {publicationsList.length > 0 ? (
            <div className="space-y-4">
              {publicationsList.map((item) => (
                <ItemCard key={item.id}>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-md px-2 py-0.5 font-mono text-[11px] font-bold uppercase ${getStatusBadgeClass(item.status)}`}
                    >
                      {item.status}
                    </span>
                    <Meta icon={Calendar} className="ml-auto">
                      {item.date}
                    </Meta>
                  </div>

                  <h4 className="mt-2.5 text-base leading-snug font-bold text-neutral-100">
                    {item.title}
                  </h4>

                  <p className="mt-1.5 text-sm font-semibold text-[#B6F36B] italic">
                    {item.authors}
                  </p>

                  <p className="mt-1 text-sm text-neutral-400">
                    {item.journalOrConference}
                  </p>

                  {item.description && (
                    <p className="mt-2.5 rounded-lg border border-white/[0.06] bg-[#0e0c12]/60 p-3 text-sm leading-relaxed text-neutral-400">
                      {item.description}
                    </p>
                  )}

                  {item.doiOrUrl && (
                    <div className="mt-3 border-t border-white/[0.06] pt-3">
                      <a
                        href={item.doiOrUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="-mx-1 inline-flex min-h-11 items-center gap-1.5 px-1 font-mono text-xs font-bold text-[#B6F36B] transition-colors hover:text-[#c8f78a]"
                      >
                        <LinkIcon size={12} />
                        <span>View publication</span>
                        <ExternalLink size={12} />
                      </a>
                    </div>
                  )}
                </ItemCard>
              ))}
            </div>
          ) : (
            <WidgetEmpty
              icon={BookOpen}
              title="No publications added yet."
              hint="Papers, proceedings and drafts will appear here."
            />
          )}
        </div>
      </GlassCard>
    </div>
  );
}
