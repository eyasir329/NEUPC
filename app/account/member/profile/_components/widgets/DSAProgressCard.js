'use client';

import { GlassCard, WidgetHeader } from './WidgetKit';

export function DSAProgressCard({
  dsa,
  handles,
  activePlatform,
  setActivePlatform,
}) {
  const stats =
    activePlatform === 'combined'
      ? {
          easy: Object.values(dsa).reduce((sum, s) => sum + s.easy, 0),
          easyTotal: Object.values(dsa).reduce(
            (sum, s) => sum + s.easyTotal,
            0
          ),
          medium: Object.values(dsa).reduce((sum, s) => sum + s.medium, 0),
          mediumTotal: Object.values(dsa).reduce(
            (sum, s) => sum + s.mediumTotal,
            0
          ),
          hard: Object.values(dsa).reduce((sum, s) => sum + s.hard, 0),
          hardTotal: Object.values(dsa).reduce(
            (sum, s) => sum + s.hardTotal,
            0
          ),
        }
      : dsa[activePlatform];

  const { easy, easyTotal, medium, mediumTotal, hard, hardTotal } = stats;

  const totalSolved = easy + medium + hard;
  const grandTotal = easyTotal + mediumTotal + hardTotal;

  // Geometry is expressed in viewBox units and rendered through a viewBox, so
  // the donut scales with its container instead of being pinned to the old
  // fixed 144px SVG (which left the chart marooned in the card's whitespace).
  const VB = 200;
  const center = VB / 2;
  const radius = 78;
  const strokeWidth = 22;
  const circumference = 2 * Math.PI * radius;

  // Each arc is drawn as a single dash of its own length followed by a gap
  // covering the rest of the ring, then rotated into place by the length of
  // the arcs before it.
  const arc = (count) =>
    totalSolved > 0 ? (count / totalSolved) * circumference : 0;

  const easyLen = arc(easy);
  const mediumLen = arc(medium);
  const hardLen = arc(hard);

  const segments = [
    { key: 'easy', len: easyLen, start: 0, cls: 'stroke-emerald-400' },
    { key: 'medium', len: mediumLen, start: easyLen, cls: 'stroke-amber-400' },
    {
      key: 'hard',
      len: hardLen,
      start: easyLen + mediumLen,
      cls: 'stroke-rose-500',
    },
  ];

  const pctOfCatalogue =
    grandTotal > 0 ? Math.round((totalSolved / grandTotal) * 100) : 0;

  return (
    <GlassCard
      padding=""
      id="dsa-progress-card"
      className="relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-white/[0.08] bg-gradient-to-br from-white/[0.04] via-transparent to-transparent p-5 sm:p-6"
    >
      <div className="pointer-events-none absolute -top-12 -right-12 h-44 w-44 rounded-full bg-[#B6F36B]/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-16 -left-16 h-44 w-44 rounded-full bg-amber-500/8 blur-3xl" />

      <WidgetHeader
        title="Problem Solving"
        className="relative"
        right={
          <div
            className="relative inline-block w-full xl:w-auto"
            id="dsa-platform-dropdown-container"
          >
            <select
              value={activePlatform}
              onChange={(e) => setActivePlatform(e.target.value)}
              className="w-full cursor-pointer rounded-xl border border-white/[0.06] bg-[#1c1b1f]/80 px-3 py-2 font-mono text-xs font-bold tracking-wide text-neutral-200 backdrop-blur-sm hover:border-[#B6F36B]/30 hover:bg-[#252429] focus:border-[#B6F36B] focus:ring-1 focus:ring-[#B6F36B] focus:outline-none xl:w-auto"
              id="dsa-platform-dropdown"
            >
              {[
                'combined',
                'leetcode',
                'codeforces',
                'codechef',
                'atcoder',
              ].map((platform) => {
                const label =
                  platform === 'combined'
                    ? 'Combined Solve'
                    : platform === 'leetcode'
                      ? 'LeetCode'
                      : platform === 'codeforces'
                        ? 'Codeforces'
                        : platform === 'codechef'
                          ? 'CodeChef'
                          : 'AtCoder';
                const handle =
                  platform === 'combined'
                    ? 'All Platforms'
                    : platform === 'leetcode'
                      ? handles?.leetcode || 'eyasir329'
                      : platform === 'codeforces'
                        ? handles?.codeforces || 'eyasir329'
                        : platform === 'codechef'
                          ? handles?.codechef || 'eyasir329'
                          : handles?.atcoder || 'eyasir329';
                return (
                  <option
                    key={platform}
                    value={platform}
                    className="text-neutral-350 bg-[#131214] font-sans font-medium"
                  >
                    {label} {platform !== 'combined' ? `(${handle})` : ''}
                  </option>
                );
              })}
            </select>
          </div>
        }
      />

      {/* `flex-1` lets the chart claim the card's spare height (the card is
          stretched by its taller grid sibling), and the square, capped box
          keeps the donut circular and stops it ballooning on wide screens. */}
      <div className="relative flex flex-1 items-center justify-center py-4">
        <div className="@container relative aspect-square w-full max-w-68 min-w-40">
          <svg
            viewBox={`0 0 ${VB} ${VB}`}
            className="h-full w-full -rotate-90 drop-shadow-[0_0_18px_rgba(16,185,129,0.18)]"
            role="img"
            aria-label={`${totalSolved} problems solved: ${easy} easy, ${medium} medium, ${hard} hard`}
          >
            <circle
              cx={center}
              cy={center}
              r={radius}
              className="stroke-white/[0.04]"
              strokeWidth={strokeWidth}
              fill="transparent"
            />
            {segments.map(
              (s) =>
                s.len > 0 && (
                  <circle
                    key={s.key}
                    cx={center}
                    cy={center}
                    r={radius}
                    className={`${s.cls} transition-all duration-500`}
                    strokeWidth={strokeWidth}
                    fill="transparent"
                    strokeDasharray={`${s.len} ${circumference - s.len}`}
                    strokeDashoffset={-s.start}
                  />
                )
            )}
          </svg>

          {/* Centre label scales with the donut via cqw units. */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span
              className="font-sans text-[26cqw] leading-none font-bold tracking-tight text-neutral-50 tabular-nums"
              id="dsa-total-solved"
            >
              {totalSolved}
            </span>
            <span className="mt-[3cqw] font-mono text-[6cqw] tracking-widest text-neutral-400 uppercase">
              Solved
            </span>
            {grandTotal > 0 && (
              <span className="mt-[4cqw] rounded-full border border-[#B6F36B]/20 bg-[#B6F36B]/10 px-[5cqw] py-[1.5cqw] font-mono text-[5.5cqw] font-bold text-[#B6F36B]">
                {pctOfCatalogue}% of {grandTotal}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="relative mt-2 grid grid-cols-3 gap-2 border-t border-white/[0.06] pt-4">
        {[
          {
            label: 'Easy',
            dot: 'bg-emerald-400',
            value: easy,
            total: easyTotal,
            id: 'dsa-easy-count',
          },
          {
            label: 'Medium',
            dot: 'bg-amber-400',
            value: medium,
            total: mediumTotal,
            id: 'dsa-medium-count',
          },
          {
            label: 'Hard',
            dot: 'bg-rose-500',
            value: hard,
            total: hardTotal,
            id: 'dsa-hard-count',
          },
        ].map((row) => (
          <div
            key={row.label}
            className="flex flex-col items-center text-center"
          >
            <div className="mb-1.5 flex items-center gap-1.5">
              <span
                className={`h-2 w-2 rounded-full shadow-[0_0_6px_currentColor] ${row.dot}`}
              />
              <span className="text-xs font-semibold text-neutral-400">
                {row.label}
              </span>
            </div>
            <span
              className="font-mono text-base font-bold text-neutral-100"
              id={row.id}
            >
              {row.value}
              <span className="text-sm font-normal text-neutral-500">
                /{row.total}
              </span>
            </span>
          </div>
        ))}
      </div>
    </GlassCard>
  );
}
