'use client';

import { Shield, Trophy, Activity, Globe, MapPin } from 'lucide-react';
import {
  GlassCard,
  WidgetHeader,
  WidgetCount,
  WidgetEmpty,
  ItemCard,
  Meta,
} from './WidgetKit';

function getTypeIcon(itemType) {
  switch (itemType) {
    case 'ICPC':
      return <Trophy size={15} className="text-[#B6F36B]" />;
    case 'IUPC':
      return <Trophy size={15} className="text-sky-400" />;
    case 'Hackathon':
      return <Globe size={15} className="text-emerald-400" />;
    case 'CTF':
      return <Shield size={15} className="text-amber-400" />;
    default:
      return <Activity size={15} className="text-neutral-400" />;
  }
}

function getTypeBadgeClass(itemType) {
  switch (itemType) {
    case 'ICPC':
      return 'bg-[#B6F36B]/10 text-[#B6F36B] border border-[#B6F36B]/20';
    case 'IUPC':
      return 'bg-sky-500/10 text-sky-400 border border-sky-500/20';
    case 'Hackathon':
      return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20';
    case 'CTF':
      return 'bg-amber-500/10 text-amber-400 border border-amber-500/20';
    default:
      return 'bg-neutral-500/10 text-neutral-400 border border-neutral-500/20';
  }
}

export function OfflineParticipationWidget({ items }) {
  const list = items || [];

  return (
    <GlassCard
      padding=""
      className="relative flex flex-col overflow-hidden p-5 text-left sm:p-6"
      id="offline-participation-widget"
    >
      <div className="pointer-events-none absolute -top-12 -right-12 h-36 w-36 rounded-full bg-amber-500/8 blur-3xl" />
      <div className="relative">
        <WidgetHeader
          icon={Trophy}
          title="Offline Contest Participation"
          right={list.length > 0 ? <WidgetCount>{list.length}</WidgetCount> : null}
        />

        {list.length > 0 ? (
          <div className="fluid-grid fluid-grid-lg">
            {list.map((item) => (
              <ItemCard key={item.id}>
                <div className="flex items-start gap-3.5">
                  <span className="mt-0.5 shrink-0 rounded-lg border border-white/[0.06] bg-neutral-950 p-2.5">
                    {getTypeIcon(item.type)}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-md px-2 py-0.5 font-mono text-[11px] font-bold uppercase ${getTypeBadgeClass(item.type)}`}
                      >
                        {item.type}
                      </span>
                      {item.rank && (
                        <span className="rounded-md border border-amber-500/20 bg-amber-500/10 px-2 py-0.5 font-mono text-[11px] font-bold text-amber-400">
                          ★ {item.rank}
                        </span>
                      )}
                    </div>

                    <h5 className="text-base leading-snug font-bold text-neutral-100">
                      {item.event}
                    </h5>

                    <p className="mt-1 text-sm text-neutral-300">
                      <span className="font-mono text-xs tracking-wide text-neutral-500 uppercase">
                        Role:
                      </span>{' '}
                      {item.role}
                    </p>

                    <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
                      <Meta>{item.date}</Meta>
                      {item.venue && <Meta icon={MapPin}>{item.venue}</Meta>}
                    </div>
                  </div>
                </div>
              </ItemCard>
            ))}
          </div>
        ) : (
          <WidgetEmpty
            icon={Trophy}
            title="No offline contests logged."
            hint="ICPC, IUPC, hackathons and CTFs will appear here."
          />
        )}
      </div>
    </GlassCard>
  );
}
