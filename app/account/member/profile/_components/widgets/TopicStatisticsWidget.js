/**
 * @file Problem-solving statistics broken down by algorithmic topic.
 *
 * The section answers three questions, in this order:
 *   1. Overall — how much of the catalogue is solved?
 *   2. Ranking — which topics are strong, which are weak?
 *   3. Evidence — which problems were actually solved under a topic?
 *
 * (3) is progressive: cards collapse to header + proficiency bar, and expand
 * on click. Twenty topics x ten problems is otherwise a two-hundred item wall
 * that nobody scans.
 *
 * Colour is load-bearing and non-overlapping:
 *   - Progress bars encode PROFICIENCY (rose < 40% < amber < 70% < lime).
 *   - Difficulty glyphs encode DIFFICULTY (emerald / amber / rose).
 *   - A topic's own `color` is decorative identity only, and is confined to
 *     the leading dot so it can never be mistaken for either scale.
 *
 * Caps applied defensively (even if the caller passes more):
 *   - At most 20 topics shown
 *   - At most 10 solved-problem chips per topic
 *
 * @module TopicStatisticsWidget
 */

'use client';

import { useMemo, useState } from 'react';
import {
  ArrowDownWideNarrow,
  BookOpen,
  ChevronDown,
  ExternalLink,
  Search,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { WidgetEmpty } from './WidgetKit';

const MAX_TOPICS = 20;
const MAX_PROBLEMS_PER_TOPIC = 10;

/** Proficiency thresholds, shared by the bar, the percentage and the summary. */
const PROFICIENCY = [
  { min: 70, bar: 'bg-[#B6F36B]', text: 'text-[#B6F36B]', label: 'Strong' },
  { min: 40, bar: 'bg-amber-400', text: 'text-amber-300', label: 'Growing' },
  { min: 0, bar: 'bg-rose-500', text: 'text-rose-300', label: 'Early' },
];

function proficiencyOf(pct) {
  return (
    PROFICIENCY.find((p) => pct >= p.min) ?? PROFICIENCY[PROFICIENCY.length - 1]
  );
}

/**
 * Difficulty is shown always, never on hover — it is the single most useful
 * attribute of a solved problem and hover does not exist on touch.
 */
const DIFFICULTY = {
  Easy: {
    glyph: 'E',
    tone: 'text-emerald-300 border-emerald-400/25 bg-emerald-400/10',
  },
  Medium: {
    glyph: 'M',
    tone: 'text-amber-300 border-amber-400/25 bg-amber-400/10',
  },
  Hard: { glyph: 'H', tone: 'text-rose-300 border-rose-400/25 bg-rose-400/10' },
};

const TOPIC_DOT = {
  emerald: 'bg-emerald-400',
  sky: 'bg-sky-400',
  amber: 'bg-amber-400',
  rose: 'bg-rose-400',
  indigo: 'bg-indigo-400',
  purple: 'bg-[#B6F36B]',
};

const SORTS = {
  proficiency: { label: 'Proficiency', compare: (a, b) => b.pct - a.pct },
  solved: { label: 'Most solved', compare: (a, b) => b.solved - a.solved },
  weakest: { label: 'Needs work', compare: (a, b) => a.pct - b.pct },
  name: { label: 'A–Z', compare: (a, b) => a.name.localeCompare(b.name) },
};

/** Clamped percentage — real data can drift past `total`. */
function percentOf(solved, total) {
  if (!total || total <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((solved / total) * 100)));
}

function ProblemChip({ problem }) {
  const d = DIFFICULTY[problem.difficulty];
  return (
    <a
      href={problem.url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${problem.title} — ${problem.difficulty || 'unrated'} on ${problem.platform} (opens in a new tab)`}
      title={`${problem.platform}${problem.solvedAt ? ` · solved ${problem.solvedAt}` : ''}`}
      className="group/chip inline-flex max-w-full items-center gap-1.5 rounded-md border border-white/[0.06] bg-white/[0.025] py-1 pr-2 pl-1.5 font-mono text-[11px] text-neutral-300 transition-colors hover:border-[#B6F36B]/30 hover:bg-[#B6F36B]/10 hover:text-[#B6F36B] focus-visible:ring-1 focus-visible:ring-[#B6F36B]/60 focus-visible:outline-none"
    >
      {d && (
        <span
          aria-hidden
          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border text-[11px] font-bold ${d.tone}`}
        >
          {d.glyph}
        </span>
      )}
      <span className="min-w-0 truncate">{problem.title}</span>
      <ExternalLink
        size={10}
        aria-hidden
        className="shrink-0 text-neutral-600 transition-colors group-hover/chip:text-[#B6F36B]"
      />
    </a>
  );
}

function TopicCard({ topic, expanded, onToggle }) {
  const { pct } = topic;
  const prof = proficiencyOf(pct);
  const panelId = `topic-${topic.id}-problems`;

  // Most recent first — "Recent solves" should actually be recent.
  const ranked = useMemo(
    () =>
      [...(topic.problems || [])].sort((a, b) =>
        String(b.solvedAt || '').localeCompare(String(a.solvedAt || ''))
      ),
    [topic.problems]
  );
  const problems = ranked.slice(0, MAX_PROBLEMS_PER_TOPIC);

  // Count against the topic's real solved total, not the array we were handed —
  // a topic with solved:42 and 10 supplied problems is hiding 32, not 0.
  const hiddenCount = Math.max(0, topic.solved - problems.length);
  const hasProblems = problems.length > 0;

  return (
    <article
      className={`flex flex-col rounded-2xl border transition-colors ${
        expanded
          ? 'border-white/[0.14] bg-white/[0.035]'
          : 'border-white/[0.06] bg-white/[0.015] hover:border-white/[0.14] hover:bg-white/[0.03]'
      }`}
    >
      <button
        type="button"
        onClick={hasProblems ? onToggle : undefined}
        aria-expanded={hasProblems ? expanded : undefined}
        aria-controls={hasProblems ? panelId : undefined}
        disabled={!hasProblems}
        className="flex flex-col gap-2.5 rounded-2xl p-4 text-left focus-visible:ring-1 focus-visible:ring-[#B6F36B]/60 focus-visible:outline-none disabled:cursor-default sm:p-5"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              className={`h-2 w-2 shrink-0 rounded-full ${TOPIC_DOT[topic.color] || TOPIC_DOT.emerald}`}
              aria-hidden
            />
            <h3 className="min-w-0 truncate text-sm font-bold text-neutral-100">
              {topic.name}
            </h3>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <span
              className={`font-mono text-base font-bold tabular-nums ${prof.text}`}
            >
              {pct}%
            </span>
            {hasProblems && (
              <ChevronDown
                size={14}
                aria-hidden
                className={`text-neutral-500 transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`}
              />
            )}
          </div>
        </div>

        <div
          className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]"
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`${topic.name}: ${topic.solved} of ${topic.total} solved`}
        >
          <div
            className={`h-full rounded-full transition-[width] duration-700 ${prof.bar}`}
            style={{ width: `${pct}%` }}
          />
        </div>

        <p className="font-mono text-[11px] text-neutral-400">
          <span className="font-bold text-neutral-200 tabular-nums">
            {topic.solved}
          </span>
          <span className="text-neutral-500"> / </span>
          <span className="tabular-nums">{topic.total}</span>
          <span className="ml-1 text-neutral-500">solved</span>
          {hasProblems && !expanded && (
            <span className="ml-2 text-neutral-500">· tap to view</span>
          )}
        </p>
      </button>

      {hasProblems && expanded && (
        <div
          id={panelId}
          className="border-t border-white/[0.06] px-4 pt-3 pb-4 sm:px-5"
        >
          <p className="mb-2 font-mono text-[11px] font-bold tracking-[0.12em] text-neutral-500 uppercase">
            Recent solves
          </p>
          <div className="flex flex-wrap gap-1.5">
            {problems.map((p) => (
              <ProblemChip key={p.id} problem={p} />
            ))}
            {hiddenCount > 0 && (
              <span className="inline-flex items-center rounded-md border border-dashed border-white/[0.08] px-2 py-1 font-mono text-[11px] text-neutral-400">
                +{hiddenCount} more solved
              </span>
            )}
          </div>
        </div>
      )}
    </article>
  );
}

/** Compact stat for the summary rail. */
function SummaryStat({ icon: Icon, label, value, tone = 'text-neutral-200' }) {
  return (
    <div className="flex min-w-0 items-center gap-2">
      {Icon && (
        <Icon size={13} aria-hidden className="shrink-0 text-neutral-500" />
      )}
      <span className="font-mono text-[11px] tracking-wide text-neutral-500 uppercase">
        {label}
      </span>
      <span
        className={`min-w-0 truncate font-mono text-[11px] font-bold ${tone}`}
      >
        {value}
      </span>
    </div>
  );
}

export function TopicStatisticsWidget({ subjectProgress, topics: topicsProp }) {
  // Accept both prop names — the parent passes `topics` from `p.topicStats`,
  // and historical callers used `subjectProgress` from `p.subjectProgress`.
  const allTopics = topicsProp ?? subjectProgress ?? [];

  const [sort, setSort] = useState('proficiency');
  const [query, setQuery] = useState('');
  const [expandedId, setExpandedId] = useState(null);

  // Normalise once: drop empty topics, clamp percentages.
  const normalised = useMemo(
    () =>
      allTopics
        .filter((t) => (t?.total ?? 0) > 0)
        .slice(0, MAX_TOPICS)
        .map((t) => ({
          ...t,
          solved: Math.max(0, t.solved ?? 0),
          pct: percentOf(t.solved, t.total),
        })),
    [allTopics]
  );

  const summary = useMemo(() => {
    if (normalised.length === 0) return null;
    const solved = normalised.reduce((n, t) => n + t.solved, 0);
    const total = normalised.reduce((n, t) => n + t.total, 0);
    const byPct = [...normalised].sort((a, b) => b.pct - a.pct);
    return {
      solved,
      total,
      pct: percentOf(solved, total),
      strongest: byPct[0],
      weakest: byPct[byPct.length - 1],
    };
  }, [normalised]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = q
      ? normalised.filter((t) => t.name.toLowerCase().includes(q))
      : normalised;
    return [...filtered].sort(SORTS[sort].compare);
  }, [normalised, query, sort]);

  if (normalised.length === 0) {
    return (
      <div className="flex h-full flex-col" id="topic-statistics-widget">
        <WidgetEmpty
          icon={BookOpen}
          title="No topic data yet."
          hint="Solved problems grouped by topic will appear here."
        />
      </div>
    );
  }

  const overall = proficiencyOf(summary.pct);

  return (
    <div className="flex h-full flex-col" id="topic-statistics-widget">
      {/* Summary — the answer to "how am I doing overall?", replacing the
          old header that merely disclosed internal display caps. */}
      <div className="mb-4 flex flex-wrap items-center gap-x-5 gap-y-2 rounded-xl border border-white/[0.06] bg-white/[0.02] px-4 py-3">
        <div className="flex items-baseline gap-2">
          <span
            className={`font-mono text-2xl font-bold tabular-nums ${overall.text}`}
          >
            {summary.pct}%
          </span>
          <span className="font-mono text-[11px] text-neutral-400 tabular-nums">
            {summary.solved} / {summary.total} solved
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
          <SummaryStat
            icon={TrendingUp}
            label="Strongest"
            value={`${summary.strongest.name} · ${summary.strongest.pct}%`}
            tone="text-[#B6F36B]"
          />
          <SummaryStat
            icon={TrendingDown}
            label="Needs work"
            value={`${summary.weakest.name} · ${summary.weakest.pct}%`}
            tone="text-rose-300"
          />
        </div>
      </div>

      {/* Controls — twenty topics are only navigable with sort + filter. */}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="relative min-w-[10rem] flex-1">
          <Search
            size={13}
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-neutral-500"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter topics…"
            aria-label="Filter topics by name"
            className="w-full rounded-lg border border-white/[0.06] bg-white/[0.02] py-2 pr-3 pl-8 font-mono text-[11px] text-neutral-200 placeholder:text-neutral-500 focus:border-[#B6F36B]/30 focus-visible:ring-1 focus-visible:ring-[#B6F36B]/40 focus-visible:outline-none"
          />
        </div>
        <div className="flex items-center gap-1.5">
          <ArrowDownWideNarrow
            size={13}
            aria-hidden
            className="text-neutral-500"
          />
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label="Sort topics"
            className="rounded-lg border border-white/[0.06] bg-white/[0.02] px-2 py-2 font-mono text-[11px] font-bold text-neutral-200 focus:border-[#B6F36B]/30 focus-visible:ring-1 focus-visible:ring-[#B6F36B]/40 focus-visible:outline-none"
          >
            {Object.entries(SORTS).map(([key, s]) => (
              <option key={key} value={key} className="bg-[#110f15]">
                {s.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {visible.length > 0 ? (
        <div className="grid grid-cols-1 gap-3 @3xl:grid-cols-2 @5xl:grid-cols-3">
          {visible.map((topic) => (
            <TopicCard
              key={topic.id}
              topic={topic}
              expanded={expandedId === topic.id}
              onToggle={() =>
                setExpandedId((cur) => (cur === topic.id ? null : topic.id))
              }
            />
          ))}
        </div>
      ) : (
        <p className="py-8 text-center font-mono text-[11px] text-neutral-500">
          No topics match “{query.trim()}”.
        </p>
      )}
    </div>
  );
}
