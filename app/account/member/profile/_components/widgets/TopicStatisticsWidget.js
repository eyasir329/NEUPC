/**
 * @file Problem-solving statistics broken down by algorithmic topic. Each
 *   topic shows a solved/total progress bar and expands in place to list the
 *   problems solved under it, each linking out to the source platform.
 *
 * Expanding inline (rather than opening a modal) keeps the surrounding page
 * context visible and avoids focus-trap handling on touch devices.
 *
 * Renders demo data — see `topicStats` in demoProfileData.js.
 *
 * @module TopicStatisticsWidget
 */

'use client';

import { useState } from 'react';
import { ChevronRight, ExternalLink, Layers } from 'lucide-react';
import { GlassCard, WidgetHeader, WidgetCount, WidgetEmpty } from './WidgetKit';

const BAR = {
  emerald: 'bg-emerald-500',
  sky: 'bg-sky-500',
  amber: 'bg-amber-500',
  rose: 'bg-rose-500',
  indigo: 'bg-indigo-500',
  purple: 'bg-[#B6F36B]',
};

const TEXT = {
  emerald: 'text-emerald-400',
  sky: 'text-sky-400',
  amber: 'text-amber-400',
  rose: 'text-rose-400',
  indigo: 'text-indigo-400',
  purple: 'text-[#B6F36B]',
};

const DIFFICULTY = {
  Easy: 'border-emerald-500/20 bg-emerald-500/10 text-emerald-400',
  Medium: 'border-amber-500/20 bg-amber-500/10 text-amber-400',
  Hard: 'border-rose-500/20 bg-rose-500/10 text-rose-400',
};

function fmtDate(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? ''
    : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function TopicRow({ topic, expanded, onToggle }) {
  const pct = topic.total > 0 ? Math.round((topic.solved / topic.total) * 100) : 0;
  const panelId = `topic-panel-${topic.id}`;
  const problems = topic.problems || [];

  return (
    <div className="rounded-xl border border-white/[0.05] bg-white/[0.02] transition-colors hover:border-[#B6F36B]/25 hover:bg-white/[0.04]">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={expanded}
        aria-controls={panelId}
        className="flex w-full cursor-pointer flex-col gap-2 rounded-xl p-4 text-left transition-colors hover:bg-white/[0.02]"
      >
        <div className="flex items-center gap-3">
          <ChevronRight
            size={16}
            className={`shrink-0 text-neutral-500 transition-transform duration-200 ${
              expanded ? 'rotate-90 text-[#B6F36B]' : ''
            }`}
          />
          <span className="min-w-0 flex-1 text-sm font-semibold text-neutral-100">
            {topic.name}
          </span>
          <span className="shrink-0 font-mono text-sm font-bold text-neutral-100 tabular-nums">
            {topic.solved}
            <span className="font-normal text-neutral-500">/{topic.total}</span>
          </span>
          <span
            className={`w-10 shrink-0 text-right font-mono text-xs font-bold tabular-nums ${TEXT[topic.color] || 'text-neutral-400'}`}
          >
            {pct}%
          </span>
        </div>

        <div className="h-2 w-full overflow-hidden rounded-full border border-white/[0.04] bg-[#110f15]">
          <div
            className={`h-full rounded-full transition-all duration-700 ${BAR[topic.color] || 'bg-emerald-500'}`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </button>

      {expanded && (
        <div id={panelId} className="border-t border-white/[0.05] px-4 pt-3 pb-4">
          {problems.length > 0 ? (
            <ul className="space-y-1.5">
              {problems.map((prob) => (
                <li key={prob.id}>
                  <a
                    href={prob.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex min-h-11 flex-col justify-center gap-1 rounded-lg px-2 py-2 transition-colors hover:bg-white/[0.04]"
                  >
                    <span className="flex items-center gap-1.5 text-sm font-medium text-neutral-200 transition-colors group-hover:text-[#B6F36B]">
                      {prob.title}
                      <ExternalLink
                        size={12}
                        className="shrink-0 text-neutral-600 transition-colors group-hover:text-[#B6F36B]"
                      />
                    </span>
                    <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                      <span
                        className={`rounded-md border px-2 py-0.5 font-mono text-[11px] font-bold ${
                          DIFFICULTY[prob.difficulty] ||
                          'border-neutral-500/20 bg-neutral-500/10 text-neutral-400'
                        }`}
                      >
                        {prob.difficulty}
                      </span>
                      <span className="font-mono text-xs text-neutral-500">
                        {prob.platform}
                      </span>
                      {prob.solvedAt && (
                        <span className="font-mono text-xs text-neutral-600">
                          {fmtDate(prob.solvedAt)}
                        </span>
                      )}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-2 py-3 text-sm text-neutral-500">
              No solved problems recorded for this topic yet.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export function TopicStatisticsWidget({ topics }) {
  const list = topics || [];
  const [openId, setOpenId] = useState(null);

  const totalSolved = list.reduce((sum, t) => sum + (t.solved || 0), 0);

  return (
    <GlassCard
      padding=""
      className="relative flex h-full flex-col overflow-hidden p-5 text-left sm:p-6"
      id="topic-statistics-widget"
    >
      <div className="pointer-events-none absolute -top-10 -right-10 h-32 w-32 rounded-full bg-[#B6F36B]/8 blur-3xl" />
      <div className="relative">
        <WidgetHeader
          icon={Layers}
          title="Topic Statistics"
          right={
            list.length > 0 ? (
              <WidgetCount>{totalSolved} solved</WidgetCount>
            ) : null
          }
        />

        {list.length > 0 ? (
          <div className="space-y-2.5">
            {list.map((topic) => (
              <TopicRow
                key={topic.id}
                topic={topic}
                expanded={openId === topic.id}
                onToggle={() =>
                  setOpenId((cur) => (cur === topic.id ? null : topic.id))
                }
              />
            ))}
          </div>
        ) : (
          <WidgetEmpty
            icon={Layers}
            title="No topic data yet."
            hint="Solved problems grouped by topic will appear here."
          />
        )}
      </div>
    </GlassCard>
  );
}
