'use client';

import { FolderGit2, ExternalLink } from 'lucide-react';
import {
  GlassCard,
  WidgetHeader,
  WidgetCount,
  WidgetEmpty,
  ItemCard,
} from './WidgetKit';

export function ProjectsWidget({ projects }) {
  const list = projects || [];

  return (
    <GlassCard
      padding=""
      className="relative overflow-hidden p-5 text-left sm:p-6"
      id="open-source-projects-widget"
    >
      <div className="pointer-events-none absolute -top-12 -right-12 h-36 w-36 rounded-full bg-[#B6F36B]/8 blur-3xl" />
      <div className="relative">
        <WidgetHeader
          icon={FolderGit2}
          title="Open-Source Repositories"
          right={list.length > 0 ? <WidgetCount>{list.length}</WidgetCount> : null}
        />

        {list.length > 0 ? (
          <div className="fluid-grid fluid-grid-sm">
            {list.map((p) => (
              <ItemCard key={p.id} className="flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    {p.url ? (
                      <a
                        href={p.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="-my-1 flex min-h-11 min-w-0 items-start gap-2 py-1 text-base font-bold text-neutral-100 transition-colors hover:text-[#B6F36B]"
                      >
                        <FolderGit2
                          size={15}
                          className="mt-0.5 shrink-0 text-neutral-500 group-hover:text-[#B6F36B]"
                        />
                        <span className="wrap-break-word">{p.title}</span>
                        <ExternalLink
                          size={12}
                          className="mt-1 shrink-0 opacity-0 transition-opacity group-hover:opacity-100"
                        />
                      </a>
                    ) : (
                      <div className="flex min-w-0 items-start gap-2 text-base font-bold text-neutral-100">
                        <FolderGit2 size={15} className="mt-0.5 shrink-0 text-neutral-500" />
                        <span className="wrap-break-word">{p.title}</span>
                      </div>
                    )}

                    {p.stars !== undefined && p.stars > 0 && (
                      <span className="shrink-0 rounded-md border border-amber-500/20 bg-amber-500/10 px-2 py-0.5 font-mono text-[11px] font-bold text-amber-400">
                        ★ {p.stars}
                      </span>
                    )}
                  </div>

                  <p className="text-sm leading-relaxed text-neutral-400">
                    {p.desc}
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-4">
                  {p.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md border border-[#B6F36B]/15 bg-[#B6F36B]/8 px-2 py-0.5 font-mono text-[11px] font-bold text-[#B6F36B]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </ItemCard>
            ))}
          </div>
        ) : (
          <WidgetEmpty
            icon={FolderGit2}
            title="No software repositories configured yet."
            hint="Projects you link will show up here."
          />
        )}
      </div>
    </GlassCard>
  );
}
