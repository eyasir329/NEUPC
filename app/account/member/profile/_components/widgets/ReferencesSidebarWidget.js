'use client';

import { Users, Mail, Phone } from 'lucide-react';
import {
  GlassCard,
  WidgetHeader,
  WidgetCount,
  WidgetEmpty,
  ItemCard,
} from './WidgetKit';

export function ReferencesSidebarWidget({ references }) {
  const list = references || [];

  return (
    <GlassCard
      padding=""
      className="relative overflow-hidden p-5 sm:p-6"
      id="references-sidebar-widget"
    >
      <div className="pointer-events-none absolute -bottom-10 -right-10 h-32 w-32 rounded-full bg-violet-500/8 blur-3xl" />
      <div className="relative">
        <WidgetHeader
          icon={Users}
          title="References"
          right={list.length > 0 ? <WidgetCount>{list.length}</WidgetCount> : null}
        />

        {list.length > 0 ? (
          <div className="space-y-3" id="sidebar-references-list">
            {list.map((ref) => (
              <ItemCard key={ref.id}>
                <h4 className="text-base leading-snug font-bold text-neutral-100">
                  {ref.name}
                </h4>
                <p className="mt-1 text-sm font-medium text-neutral-300">
                  {ref.designation}
                </p>
                <p className="text-sm text-neutral-400">{ref.institution}</p>

                <div className="mt-2.5 flex flex-col gap-1.5 border-t border-white/[0.05] pt-2.5">
                  <a
                    href={`mailto:${ref.email}`}
                    className="-mx-1 flex min-h-11 items-center gap-2 rounded-md px-1 font-mono text-xs text-neutral-400 transition-colors hover:bg-white/[0.03] hover:text-[#B6F36B]"
                    title={ref.email}
                  >
                    <Mail size={13} className="shrink-0 text-neutral-500" />
                    <span className="truncate">{ref.email}</span>
                  </a>
                  {ref.phone && (
                    <a
                      href={`tel:${ref.phone}`}
                      className="-mx-1 flex min-h-11 items-center gap-2 rounded-md px-1 font-mono text-xs text-neutral-400 transition-colors hover:bg-white/[0.03] hover:text-[#B6F36B]"
                    >
                      <Phone size={13} className="shrink-0 text-neutral-500" />
                      <span>{ref.phone}</span>
                    </a>
                  )}
                </div>
              </ItemCard>
            ))}
          </div>
        ) : (
          <WidgetEmpty
            icon={Users}
            title="No references synced yet."
            hint="Add supervisors or instructors."
          />
        )}
      </div>
    </GlassCard>
  );
}
