/**
 * @file Self-contained mini line chart for contest rating progression.
 *
 * The contest list carries a per-contest rating delta (e.g. "+36") and no
 * absolute rating, so the chart plots a *cumulative delta* per platform —
 * "how much rating this platform gained across these contests" — starting at
 * zero. It deliberately does not invent an absolute starting rating, and the
 * x-axis is labelled as contest ordinals rather than dates, because the data
 * carries no dates to order by.
 *
 * Kept dependency-free (no Recharts) so the parent can pass the contest list
 * directly without first constructing a `ratingHistory` shape.
 *
 * @module ContestRatingChart
 */

'use client';

import { useCallback, useId, useMemo, useRef, useState } from 'react';

const PLATFORM_META = {
  LeetCode: { short: 'LC', color: '#facc15' },
  Codeforces: { short: 'CF', color: '#f87171' },
  AtCoder: { short: 'AC', color: '#60a5fa' },
  CodeChef: { short: 'CC', color: '#c084fc' },
};

const FALLBACK_COLOR = '#a3a3a3';

/** Narrowest each contest may render before the chart starts scrolling. */
const MIN_PX_PER_POINT = 26;

const metaFor = (host) =>
  PLATFORM_META[host] || { short: '??', color: FALLBACK_COLOR };

/** Parse "+36" / "-12" / "36" into a signed number. */
function parseDelta(rating) {
  const n = Number.parseInt(String(rating ?? '').replace(/[^\d+-]/g, ''), 10);
  return Number.isFinite(n) ? n : 0;
}

/**
 * Build a cumulative-delta series per platform, preserving the order the
 * contests arrive in (the caller's order is the only ordering signal we have —
 * re-sorting by delta magnitude would fabricate a progression that reads as
 * chronological but isn't).
 */
function buildSeries(contests) {
  const series = {};

  contests.forEach((c) => {
    const host = c.host || 'Unknown';
    if (!series[host]) series[host] = [];
    const delta = parseDelta(c.rating);
    const prev = series[host].length
      ? series[host][series[host].length - 1].cumulative
      : 0;
    series[host].push({
      x: series[host].length + 1,
      cumulative: prev + delta,
      delta,
      host,
      name: c.name,
      rank: c.rank,
    });
  });

  return series;
}

/**
 * Per-platform summary derived from the already-built series, so the footer and
 * the plotted line can never disagree about the net figure.
 */
function buildStats(series, platforms) {
  return platforms.map((host) => {
    const points = series[host];
    const deltas = points.map((d) => d.delta);
    const gains = deltas.filter((d) => d > 0);
    return {
      host,
      contests: points.length,
      net: points[points.length - 1].cumulative,
      best: gains.length ? Math.max(...gains) : Math.max(...deltas),
      // Contests that moved rating up, out of those that moved it at all — a
      // zero-delta contest is neither a win nor a loss.
      winRate: (() => {
        const decided = deltas.filter((d) => d !== 0).length;
        return decided ? Math.round((gains.length / decided) * 100) : null;
      })(),
    };
  });
}

export function ContestRatingChart({ contests, className = '' }) {
  const reactId = useId();
  const wrapRef = useRef(null);
  const [hovered, setHovered] = useState(null);
  const [tip, setTip] = useState(null);

  const { series, platforms, stats } = useMemo(() => {
    const built = buildSeries(contests || []);
    const hosts = Object.keys(built).filter((k) => built[k].length > 0);
    return { series: built, platforms: hosts, stats: buildStats(built, hosts) };
  }, [contests]);

  const hasData = platforms.length > 0;

  // Layout. The viewBox is a fixed coordinate space and the SVG scales
  // uniformly into whatever width it gets (see preserveAspectRatio below), so
  // these are design units, not pixels.
  const PAD_TOP = 16;
  const PAD_BOTTOM = 30;
  const PAD_LEFT = 44;
  const PAD_RIGHT = 14;
  const HEIGHT = 220;
  const STEP = 60;

  const maxPoints = Math.max(1, ...platforms.map((p) => series[p].length));
  const width = Math.max(320, maxPoints * STEP + PAD_LEFT + PAD_RIGHT);

  const allValues = platforms.flatMap((p) =>
    series[p].map((d) => d.cumulative)
  );
  const rawMin = Math.min(0, ...allValues);
  const rawMax = Math.max(0, ...allValues);
  // Pad the domain by 10% so points never sit on the frame, then round to a
  // clean step so the gridlines land on readable numbers.
  const span = Math.max(40, rawMax - rawMin);
  const stepSize = Math.max(20, Math.ceil(span / 4 / 20) * 20);
  const yMin = Math.floor((rawMin - span * 0.1) / stepSize) * stepSize;
  const yMax = Math.ceil((rawMax + span * 0.1) / stepSize) * stepSize;

  const xAt = (step) => PAD_LEFT + step * STEP - STEP / 2;
  const yAt = (v) =>
    PAD_TOP +
    (1 - (v - yMin) / Math.max(1, yMax - yMin)) *
      (HEIGHT - PAD_TOP - PAD_BOTTOM);

  const yTicks = [];
  for (let v = yMin; v <= yMax; v += stepSize) yTicks.push(v);

  const buildPath = (points) =>
    points
      .map((d, i) => `${i === 0 ? 'M' : 'L'}${xAt(d.x)},${yAt(d.cumulative)}`)
      .join(' ');

  const buildAreaPath = (points) => {
    if (points.length === 0) return '';
    const zero = yAt(Math.max(yMin, Math.min(0, yMax)));
    return `${buildPath(points)} L${xAt(points[points.length - 1].x)},${zero} L${xAt(points[0].x)},${zero} Z`;
  };

  /**
   * Position the tooltip in viewport coordinates from the pointer, matching the
   * heatmap's tooltip behaviour. An absolutely-positioned corner tooltip could
   * cover the point being inspected on a narrow column.
   */
  const showTip = useCallback((event, point) => {
    setHovered(`${point.host}-${point.x}`);
    const rect = event.currentTarget.getBoundingClientRect();
    setTip({
      point,
      x: rect.left + rect.width / 2,
      y: rect.top,
    });
  }, []);

  const hideTip = useCallback(() => {
    setHovered(null);
    setTip(null);
  }, []);

  if (!hasData) {
    return (
      <div
        className={`grid min-h-[12rem] place-items-center rounded-xl border border-dashed border-white/[0.06] bg-white/[0.015] px-4 text-center text-sm text-neutral-500 ${className}`}
      >
        No rating data yet
      </div>
    );
  }

  return (
    <div
      ref={wrapRef}
      className={`relative flex min-w-0 flex-col rounded-xl border border-white/[0.08] bg-[#0c0d11] p-3 ${className}`}
    >
      <div className="mb-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 px-1">
        <p className="font-mono text-[11px] font-bold tracking-[0.16em] text-neutral-500 uppercase">
          Rating progression
        </p>
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          {platforms.map((p) => (
            <span
              key={p}
              className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-neutral-400"
            >
              <span
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: metaFor(p).color }}
              />
              {p}
            </span>
          ))}
        </div>
      </div>

      {/* Horizontal scroll rather than squeeze: past the point where each
          contest gets less than MIN_PX_PER_POINT of screen the chart keeps its
          aspect ratio and the user pans, so axis labels and points stay legible
          on a phone instead of collapsing into each other. Deriving the floor
          from the point count (rather than a fixed fraction of `width`) means a
          4-contest chart never scrolls while a 40-contest one still can. */}
      <div className="-mx-1 overflow-x-auto overscroll-x-contain px-1 pb-1">
        <svg
          viewBox={`0 0 ${width} ${HEIGHT}`}
          preserveAspectRatio="xMidYMid meet"
          className="block h-[13.75rem] w-full @2xl:h-64 @4xl:h-72"
          style={{
            minWidth: `${Math.min(width, maxPoints * MIN_PX_PER_POINT + PAD_LEFT + PAD_RIGHT)}px`,
          }}
          role="img"
          aria-label={`Cumulative contest rating change across ${platforms.join(', ')}`}
        >
          <defs>
            {platforms.map((p) => (
              <linearGradient
                key={`grad-${p}-${reactId}`}
                id={`grad-${p}-${reactId}`}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="0%"
                  stopColor={metaFor(p).color}
                  stopOpacity="0.22"
                />
                <stop
                  offset="100%"
                  stopColor={metaFor(p).color}
                  stopOpacity="0"
                />
              </linearGradient>
            ))}
          </defs>

          {yTicks.map((v) => (
            <g key={`y-${v}`}>
              <line
                x1={PAD_LEFT}
                x2={width - PAD_RIGHT}
                y1={yAt(v)}
                y2={yAt(v)}
                className={
                  v === 0 ? 'stroke-white/[0.14]' : 'stroke-white/[0.05]'
                }
                strokeDasharray={v === 0 ? undefined : '2 4'}
              />
              <text
                x={PAD_LEFT - 8}
                y={yAt(v) + 3.5}
                textAnchor="end"
                className="fill-neutral-500 font-mono text-[10px]"
              >
                {v > 0 ? `+${v}` : v}
              </text>
            </g>
          ))}

          <line
            x1={PAD_LEFT}
            x2={width - PAD_RIGHT}
            y1={HEIGHT - PAD_BOTTOM}
            y2={HEIGHT - PAD_BOTTOM}
            className="stroke-white/[0.08]"
          />
          {Array.from({ length: maxPoints }, (_, i) => i + 1).map((n) => (
            <text
              key={`xl-${n}`}
              x={xAt(n)}
              y={HEIGHT - PAD_BOTTOM + 15}
              textAnchor="middle"
              className="fill-neutral-500 font-mono text-[10px]"
            >
              #{n}
            </text>
          ))}

          {platforms.map((p) => {
            const points = series[p];
            const { color } = metaFor(p);
            return (
              <g key={`line-${p}`}>
                <path
                  d={buildAreaPath(points)}
                  fill={`url(#grad-${p}-${reactId})`}
                />
                <path
                  d={buildPath(points)}
                  fill="none"
                  stroke={color}
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {points.map((d) => {
                  const key = `${p}-${d.x}`;
                  const active = hovered === key;
                  return (
                    <g key={key}>
                      <circle
                        cx={xAt(d.x)}
                        cy={yAt(d.cumulative)}
                        r={active ? 5 : 3}
                        fill={color}
                        stroke="#0c0d11"
                        strokeWidth="1.5"
                        className="pointer-events-none transition-all"
                      />
                      {/* Invisible 24-unit hit area — the visible 3px dot is far
                          below any usable touch target. Focusable so the series
                          is reachable from the keyboard. */}
                      <circle
                        cx={xAt(d.x)}
                        cy={yAt(d.cumulative)}
                        r="14"
                        fill="transparent"
                        tabIndex={0}
                        role="button"
                        aria-label={`${d.host}, ${d.name}, ${d.delta >= 0 ? '+' : ''}${d.delta} rating`}
                        className="cursor-pointer [--tw-ring-color:transparent] outline-none focus-visible:stroke-white/40"
                        strokeWidth="1"
                        onMouseEnter={(e) => showTip(e, d)}
                        onMouseLeave={hideTip}
                        onFocus={(e) => showTip(e, d)}
                        onBlur={hideTip}
                        onTouchStart={(e) => showTip(e, d)}
                      />
                    </g>
                  );
                })}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Per-platform summary. Auto-fit tracks rather than a fixed column count
          so the four cards go 1-up / 2-up / 4-up from the space actually
          available — this panel is narrow on mobile and very wide at 2560px. */}
      <dl
        className="mt-3 grid gap-2 border-t border-white/[0.06] pt-3"
        style={{
          gridTemplateColumns:
            'repeat(auto-fit, minmax(min(9.5rem, 100%), 1fr))',
        }}
      >
        {stats.map((s) => {
          const { color, short } = metaFor(s.host);
          return (
            <div
              key={s.host}
              className="min-w-0 rounded-lg border border-white/[0.06] bg-white/[0.02] p-2.5"
            >
              <dt className="flex items-center gap-1.5">
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: color }}
                  aria-hidden="true"
                />
                <span className="truncate font-mono text-[11px] font-bold tracking-wide text-neutral-300">
                  {s.host}
                </span>
                <span
                  className="ml-auto shrink-0 font-mono text-[11px] font-bold"
                  style={{ color }}
                  aria-hidden="true"
                >
                  {short}
                </span>
              </dt>
              <dd className="mt-1.5">
                <span
                  className={`font-mono text-base font-bold tabular-nums ${
                    s.net > 0
                      ? 'text-emerald-400'
                      : s.net < 0
                        ? 'text-rose-400'
                        : 'text-neutral-300'
                  }`}
                >
                  {s.net > 0 ? '+' : ''}
                  {s.net}
                </span>
                <span className="ml-1 font-mono text-[11px] text-neutral-500">
                  net
                </span>
              </dd>
              <dd className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[11px] text-neutral-500">
                <span className="tabular-nums">
                  {s.contests} contest{s.contests === 1 ? '' : 's'}
                </span>
                <span aria-hidden="true" className="text-neutral-700">
                  ·
                </span>
                <span className="tabular-nums">
                  best{' '}
                  <span
                    className={
                      s.best > 0 ? 'text-emerald-400/80' : 'text-neutral-400'
                    }
                  >
                    {s.best > 0 ? '+' : ''}
                    {s.best}
                  </span>
                </span>
                {s.winRate != null && (
                  <>
                    <span aria-hidden="true" className="text-neutral-700">
                      ·
                    </span>
                    <span className="tabular-nums">{s.winRate}% up</span>
                  </>
                )}
              </dd>
            </div>
          );
        })}
      </dl>

      {tip && (
        <div
          className="pointer-events-none fixed z-50 max-w-[min(15rem,90vw)] -translate-x-1/2 -translate-y-[calc(100%+0.5rem)] rounded-xl border bg-[#0e0c12]/95 px-3 py-2 shadow-[0_4px_24px_rgba(0,0,0,0.8)] backdrop-blur-md"
          style={{
            left: tip.x,
            top: tip.y,
            borderColor: `${metaFor(tip.point.host).color}55`,
          }}
        >
          <p
            className="font-mono text-[11px] font-bold tracking-wide uppercase"
            style={{ color: metaFor(tip.point.host).color }}
          >
            {tip.point.host}
          </p>
          <p className="mt-0.5 text-xs font-semibold text-balance text-neutral-100">
            {tip.point.name}
          </p>
          <p className="mt-1 font-mono text-[11px] text-neutral-400">
            #{tip.point.x} ·{' '}
            <span
              className={
                tip.point.delta >= 0 ? 'text-emerald-400' : 'text-rose-400'
              }
            >
              {tip.point.delta >= 0 ? '+' : ''}
              {tip.point.delta}
            </span>{' '}
            · net {tip.point.cumulative >= 0 ? '+' : ''}
            {tip.point.cumulative}
          </p>
          {tip.point.rank && (
            <p className="mt-0.5 font-mono text-[11px] text-neutral-500">
              {tip.point.rank}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
