/**
 * @file Contest credentials — best results list paired with a rating chart.
 * @module ContestCredentialsWidget
 */

'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Award, ChevronDown, Trophy } from 'lucide-react';
import { WidgetEmpty } from './WidgetKit';
import { ContestRatingChart } from './ContestRatingChart';

const PLATFORM_META = {
  LeetCode: {
    short: 'LC',
    color: 'text-[#facc15]',
    bg: 'bg-[#facc15]/10',
    border: 'border-[#facc15]/25',
  },
  Codeforces: {
    short: 'CF',
    color: 'text-[#f87171]',
    bg: 'bg-[#f87171]/10',
    border: 'border-[#f87171]/25',
  },
  AtCoder: {
    short: 'AC',
    color: 'text-[#60a5fa]',
    bg: 'bg-[#60a5fa]/10',
    border: 'border-[#60a5fa]/25',
  },
  CodeChef: {
    short: 'CC',
    color: 'text-[#c084fc]',
    bg: 'bg-[#c084fc]/10',
    border: 'border-[#c084fc]/25',
  },
};

/** Parse "+36" / "-12" / "36" into a signed number. */
function parseDelta(rating) {
  const n = Number.parseInt(String(rating ?? '').replace(/[^\d+-]/g, ''), 10);
  return Number.isFinite(n) ? n : 0;
}

function ContestListItem({ contest }) {
  const meta = PLATFORM_META[contest.host];
  const delta = parseDelta(contest.rating);
  const hasDelta = Boolean(contest.rating);

  return (
    <li className="flex items-start gap-3 rounded-lg border border-white/[0.06] bg-white/[0.02] p-3 transition-colors hover:border-white/[0.14] hover:bg-white/[0.04]">
      <span
        className={`mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border ${meta?.border || 'border-white/[0.08]'} ${meta?.bg || 'bg-white/[0.04]'} font-mono text-[11px] font-bold ${meta?.color || 'text-neutral-300'}`}
        aria-hidden="true"
      >
        {meta?.short || '??'}
      </span>
      <div className="min-w-0 flex-1">
        {/* Wraps rather than truncates — a clipped contest name ("Weekly
            Contest 3…") carries less than a two-line one in a narrow column. */}
        <p className="text-xs leading-snug font-semibold text-balance text-neutral-100">
          {contest.name}
        </p>
        <p className="mt-1 font-mono text-[11px] text-neutral-500">
          <span className="sr-only">Platform: </span>
          {contest.host}
          {contest.rank ? (
            <>
              {' · '}
              <span className="sr-only">Rank: </span>
              {contest.rank}
            </>
          ) : null}
        </p>
      </div>
      {hasDelta && (
        <span
          className={`shrink-0 rounded-md px-2 py-0.5 font-mono text-[11px] font-bold tabular-nums ${
            delta < 0
              ? 'bg-rose-500/10 text-rose-400'
              : delta > 0
                ? 'bg-emerald-500/10 text-emerald-400'
                : 'bg-neutral-500/10 text-neutral-300'
          }`}
        >
          <span className="sr-only">Rating change: </span>
          {contest.rating}
        </span>
      )}
    </li>
  );
}

export function ContestCredentialsWidget({ contests }) {
  const listRef = useRef(null);
  const [atTop, setAtTop] = useState(true);
  const [atBottom, setAtBottom] = useState(true);

  const list = useMemo(
    () =>
      (contests || [])
        .slice()
        .sort((a, b) => parseDelta(b.rating) - parseDelta(a.rating)),
    [contests]
  );

  /**
   * Track which edges the list is resting against so the fade masks only paint
   * where content is actually clipped. Runs on mount and on resize too — a
   * container that widens can reflow rows and remove the overflow entirely,
   * which a scroll-only handler would never notice.
   */
  const syncEdges = useCallback(() => {
    const el = listRef.current;
    if (!el) return;
    const { scrollTop, scrollHeight, clientHeight } = el;
    setAtTop(scrollTop <= 1);
    // 1px tolerance: fractional device-pixel ratios leave scrollTop a hair
    // short of the exact bottom, which would pin the "scroll for more" hint on.
    setAtBottom(scrollTop + clientHeight >= scrollHeight - 1);
  }, []);

  useEffect(() => {
    syncEdges();
    const el = listRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(syncEdges);
    ro.observe(el);
    return () => ro.disconnect();
  }, [syncEdges, list]);

  const handleScroll = syncEdges;

  return (
    <div className="relative" id="contest-credentials-widget">
      <div className="pointer-events-none absolute -top-10 -right-10 h-32 w-32 rounded-full bg-amber-500/8 blur-3xl" />
      <div className="relative">
        {list.length > 0 ? (
          /* Container-query split keyed to this widget's own width. `@container`
             makes the wrapper the query root, so the columns respond to the
             space the widget actually has — not to the main column's width,
             which ignores the surrounding card's padding. */
          <div className="@container">
            {/* The left column carries short rows (chip + wrapped name + delta
                badge) and stops gaining from extra width at ~20rem, while the
                chart is 658 design units wide and uses every pixel it gets. So
                the list is capped near its natural measure and the chart takes
                all remaining space, rather than splitting proportionally. The
                second step widens the list slightly on very wide containers so
                contest names stop wrapping to two lines. */}
            <div className="grid gap-5 @3xl:grid-cols-[minmax(0,17rem)_minmax(0,1fr)] @3xl:items-start @6xl:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
              {/* Left column — best contest results */}
              <div className="min-w-0">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <p className="font-mono text-[11px] font-bold tracking-[0.16em] text-neutral-500 uppercase">
                    Best results
                  </p>
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-neutral-500">
                    <Trophy
                      size={12}
                      className="text-amber-400"
                      aria-hidden="true"
                    />
                    <span className="sr-only">Total contests: </span>
                    {list.length}
                  </span>
                </div>

                {/* Scrolling list. A bare `overflow-y-auto` hides rows with no
                    hint that they exist, so the boundary carries a fade mask
                    that only paints while there's more below, and the scrollbar
                    is styled visible rather than left as an overlay that Macs
                    hide at rest. `overscroll-contain` stops the page from
                    scrolling on when the list bottoms out. */}
                <div className="relative">
                  <ul
                    ref={listRef}
                    onScroll={handleScroll}
                    tabIndex={0}
                    role="region"
                    aria-label={`Best contest results, ${list.length} contests, scrollable`}
                    className="scrollbar-themed max-h-98 space-y-1.5 overflow-y-auto overscroll-contain pr-1.5 focus-visible:ring-2 focus-visible:ring-amber-400/40 focus-visible:outline-none @3xl:max-h-108"
                    id="contest-best-results-list"
                  >
                    {list.map((c) => (
                      <ContestListItem key={c.id} contest={c} />
                    ))}
                  </ul>

                  {/* Fade affordances — pure decoration, so they never swallow
                      a click or a wheel event aimed at the list. */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-x-0 top-0 h-6 bg-linear-to-b from-[#0c0d11] to-transparent transition-opacity duration-200 ${
                      atTop ? 'opacity-0' : 'opacity-100'
                    }`}
                  />
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-linear-to-t from-[#0c0d11] to-transparent transition-opacity duration-200 ${
                      atBottom ? 'opacity-0' : 'opacity-100'
                    }`}
                  />
                </div>

                {!atBottom && (
                  <p className="mt-1.5 flex items-center justify-center gap-1 font-mono text-[11px] text-neutral-600">
                    <ChevronDown
                      size={11}
                      aria-hidden="true"
                      className="animate-pulse"
                    />
                    scroll for more
                  </p>
                )}
              </div>

              {/* Right column — rating progression chart. Gets the *unsorted*
                  list: the chart plots a cumulative running total, so it needs
                  the source order (chronological), not `list`'s delta ranking. */}
              <ContestRatingChart contests={contests} className="min-w-0" />
            </div>
          </div>
        ) : (
          <WidgetEmpty
            icon={Award}
            title="No contest milestones logged."
            hint="Your best contest results will appear here."
          />
        )}
      </div>
    </div>
  );
}
