'use client';

import { useState, useMemo } from 'react';

export function SubmissionHeatmap({
  activity,
  username,
  handles,
  activePlatform,
  setActivePlatform,
}) {
  const [hoveredDay, setHoveredDay] = useState(null);

  // Years available in the activity data, newest first. Falls back to the
  // current year if the data is empty so the dropdown still has a usable
  // starting value.
  const availableYears = useMemo(() => {
    const years = new Set();
    Object.values(activity || {}).forEach((bucket) => {
      if (!bucket || typeof bucket !== 'object') return;
      Object.keys(bucket).forEach((dateStr) => {
        const year = Number.parseInt(dateStr.slice(0, 4), 10);
        if (Number.isFinite(year)) years.add(year);
      });
    });
    const sorted = Array.from(years).sort((a, b) => b - a);
    if (sorted.length === 0) sorted.push(new Date().getFullYear());
    return sorted;
  }, [activity]);

  // Range selection — either a specific year (2025, 2024, ...) or a rolling
  // window of the past 12 months anchored to today. Stored as a tagged
  // string so the <select> can serialize it cleanly.
  const [range, setRange] = useState('last12');
  const defaultRange = `year:${availableYears[0]}`;
  const effectiveRange =
    range === 'last12' ||
    (range.startsWith('year:') &&
      availableYears.includes(Number.parseInt(range.slice(5), 10)))
      ? range
      : defaultRange;

  const daysToShow = useMemo(() => {
    if (effectiveRange === 'last12') return 364;
    // One full calendar year — Jan 1 through Dec 31 — anchored to the
    // selected year so every cell is a real entry in that year.
    const year = Number.parseInt(effectiveRange.slice(5), 10);
    const start = new Date(year, 0, 1);
    const end = new Date(year, 11, 31);
    return Math.round((end - start) / (1000 * 60 * 60 * 24)) + 1;
  }, [effectiveRange]);

  const gridCells = useMemo(() => {
    const cells = [];
    const today = new Date();

    const weeksNeeded = Math.ceil(daysToShow / 7);
    const totalCellsNum = weeksNeeded * 7;

    // For specific years, anchor the grid to Dec 31 of the selected year so
    // the calendar reads naturally left-to-right (Jan -> Dec). For the
    // rolling 12-month window, anchor to today and walk back.
    const startDate = new Date(
      effectiveRange === 'last12'
        ? today
        : new Date(Number.parseInt(effectiveRange.slice(5), 10), 11, 31)
    );
    if (effectiveRange === 'last12') {
      startDate.setDate(today.getDate() - (totalCellsNum - 1));
    } else {
      startDate.setDate(startDate.getDate() - (totalCellsNum - 1));
    }

    for (let i = 0; i < totalCellsNum; i++) {
      const currentDate = new Date(startDate);
      currentDate.setDate(startDate.getDate() + i);
      const dateStr = currentDate.toISOString().split('T')[0];

      const count =
        activePlatform === 'combined'
          ? (activity.leetcode[dateStr] || 0) +
            (activity.codeforces[dateStr] || 0) +
            (activity.codechef[dateStr] || 0) +
            (activity.atcoder[dateStr] || 0)
          : activePlatform === 'combined_github'
            ? (activity.leetcode[dateStr] || 0) +
              (activity.codeforces[dateStr] || 0) +
              (activity.codechef[dateStr] || 0) +
              (activity.atcoder[dateStr] || 0) +
              (activity.github[dateStr] || 0)
            : activePlatform === 'combined_tasks'
              ? (activity.leetcode[dateStr] || 0) +
                (activity.codeforces[dateStr] || 0) +
                (activity.codechef[dateStr] || 0) +
                (activity.atcoder[dateStr] || 0) +
                (activity.github[dateStr] || 0) +
                (activity.todolist?.[dateStr] || 0)
              : activePlatform === 'combined_all'
                ? (activity.leetcode[dateStr] || 0) +
                  (activity.codeforces[dateStr] || 0) +
                  (activity.codechef[dateStr] || 0) +
                  (activity.atcoder[dateStr] || 0) +
                  (activity.github[dateStr] || 0) +
                  (activity.todolist?.[dateStr] || 0) +
                  (activity.courseWatchTime?.[dateStr] || 0)
                : activePlatform === 'course_watch_time'
                  ? activity.courseWatchTime?.[dateStr] || 0
                  : activity[activePlatform]?.[dateStr] || 0;

      cells.push({
        date: currentDate,
        dateStr,
        count,
        dayOfWeek: currentDate.getDay(),
        month: currentDate.toLocaleString('default', { month: 'short' }),
        year: currentDate.getFullYear(),
      });
    }

    return cells;
  }, [daysToShow, effectiveRange, activity, activePlatform]);

  const columns = useMemo(() => {
    const cols = [];
    for (let i = 0; i < gridCells.length; i += 7) {
      cols.push(gridCells.slice(i, i + 7));
    }
    return cols;
  }, [gridCells]);

  const monthLabels = useMemo(() => {
    const labels = [];
    let lastMonth = '';

    columns.forEach((col, colIndex) => {
      const representativeCell = col[0];
      if (representativeCell && representativeCell.month !== lastMonth) {
        lastMonth = representativeCell.month;
        if (
          labels.length === 0 ||
          colIndex - labels[labels.length - 1].colIndex > 2
        ) {
          labels.push({ text: representativeCell.month, colIndex });
        }
      }
    });

    return labels;
  }, [columns]);

  const stats = useMemo(() => {
    const activeDates = gridCells.filter((cell) => cell.count > 0);
    const totalSubmissions = gridCells.reduce(
      (sum, cell) => sum + cell.count,
      0
    );
    const activeDaysCount = activeDates.length;

    const sortedActiveDateStrs = Array.from(
      new Set(gridCells.filter((c) => c.count > 0).map((c) => c.dateStr))
    ).sort();

    let maxStreak = 0;
    let currentStreak = 0;
    let prevDate = null;

    sortedActiveDateStrs.forEach((dateStr) => {
      const currDate = new Date(dateStr);
      if (prevDate === null) {
        currentStreak = 1;
      } else {
        const diffTime = Math.abs(currDate.getTime() - prevDate.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        if (diffDays === 1) {
          currentStreak += 1;
        } else if (diffDays > 1) {
          if (currentStreak > maxStreak) maxStreak = currentStreak;
          currentStreak = 1;
        }
      }
      prevDate = currDate;
    });

    if (currentStreak > maxStreak) maxStreak = currentStreak;

    return {
      totalSubmissions,
      activeDaysCount,
      maxStreak,
    };
  }, [gridCells]);

  const getColorClass = (count) => {
    if (count === 0)
      return 'bg-white/[0.025] hover:bg-white/[0.08] border border-white/[0.02]';
    if (count === 1)
      return 'bg-emerald-950/70 hover:bg-emerald-900/90 border border-emerald-900/40 text-white';
    if (count === 2)
      return 'bg-emerald-800/80 hover:bg-emerald-700/90 border border-emerald-700/40 text-white';
    if (count <= 4)
      return 'bg-emerald-600/90 hover:bg-emerald-500 border border-emerald-500/40 text-white shadow-[0_0_6px_rgba(16,185,129,0.25)]';
    return 'bg-emerald-400 text-neutral-950 hover:bg-emerald-300 border border-emerald-300/40 shadow-[0_0_12px_rgba(52,211,153,0.5)]';
  };

  const handleMouseEnter = (e, cell) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setHoveredDay({
      date: cell.date.toLocaleDateString('default', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      count: cell.count,
      x: rect.left + rect.width / 2,
      y: rect.top - 8,
    });
  };

  return (
    <div id="heatmap-card" className="relative overflow-visible">
      <div className="pointer-events-none absolute -top-12 -right-12 h-44 w-44 rounded-full bg-[#B6F36B]/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-12 -left-12 h-32 w-32 rounded-full bg-emerald-500/8 blur-3xl" />

      <div className="relative flex flex-wrap items-center justify-between gap-4">
        <span className="shrink-0 rounded-full border border-[#B6F36B]/20 bg-[#B6F36B]/10 px-2.5 py-1 font-mono text-[11px] font-bold text-[#B6F36B]">
          {stats.totalSubmissions}{' '}
          {activePlatform === 'course_watch_time' ? 'minutes' : 'tasks'}
        </span>

        <div className="flex w-full flex-wrap items-center gap-2.5 sm:w-auto">
          <select
            value={effectiveRange}
            onChange={(e) => setRange(e.target.value)}
            className="flex-1 cursor-pointer rounded-lg border border-white/[0.06] bg-[#110f15]/80 px-3 py-1.5 font-mono text-xs font-bold text-neutral-300 backdrop-blur-sm hover:border-[#B6F36B]/30 focus:border-[#B6F36B]/50 focus:outline-none sm:flex-none"
            id="heatmap-range-filter"
            aria-label="Filter activity heatmap by year or rolling window"
          >
            <option value="last12">last 12 months</option>
            {availableYears.map((year) => (
              <option key={year} value={`year:${year}`}>
                {year}
              </option>
            ))}
          </select>
          <select
            value={activePlatform}
            onChange={(e) => setActivePlatform(e.target.value)}
            className="flex-1 cursor-pointer rounded-xl border border-white/[0.06] bg-[#110f15]/80 px-3 py-1.5 font-mono text-xs font-bold text-neutral-200 backdrop-blur-sm hover:border-[#B6F36B]/30 hover:bg-[#1d1a25] focus:border-[#B6F36B]/50 focus:outline-none sm:flex-none"
            id="heatmap-platform-dropdown"
          >
            {[
              'combined_all',
              'combined_tasks',
              'combined_github',
              'combined',
              'github',
              'todolist',
              'course_watch_time',
              'leetcode',
              'codeforces',
              'codechef',
              'atcoder',
            ].map((platform) => {
              const label =
                platform === 'combined_all'
                  ? 'Supreme Combined (All & Lectures)'
                  : platform === 'combined_tasks'
                    ? 'Combined, GitHub & Daily Tasks'
                    : platform === 'combined_github'
                      ? 'Combined & GitHub'
                      : platform === 'combined'
                        ? 'Combined Solve'
                        : platform === 'github'
                          ? 'GitHub Contributions'
                          : platform === 'todolist'
                            ? 'Daily Todo Activity'
                            : platform === 'course_watch_time'
                              ? 'Course Watch Time'
                              : platform === 'leetcode'
                                ? 'LeetCode'
                                : platform === 'codeforces'
                                  ? 'Codeforces'
                                  : platform === 'codechef'
                                    ? 'CodeChef'
                                    : 'AtCoder';
              const handle =
                platform === 'combined_all'
                  ? 'Everything'
                  : platform === 'combined_tasks'
                    ? 'All Solve, Git & Tasks'
                    : platform === 'combined_github'
                      ? 'All Activity'
                      : platform === 'combined'
                        ? 'All Platforms'
                        : platform === 'github'
                          ? username || 'eyasir329'
                          : platform === 'todolist'
                            ? 'Daily Tasks'
                            : platform === 'course_watch_time'
                              ? 'Video Lectures'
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
                  {label}{' '}
                  {platform !== 'combined' &&
                  platform !== 'combined_github' &&
                  platform !== 'combined_tasks' &&
                  platform !== 'combined_all' &&
                  platform !== 'todolist' &&
                  platform !== 'course_watch_time'
                    ? `(${handle})`
                    : ''}
                </option>
              );
            })}
          </select>
        </div>
      </div>

      <div className="relative pb-2">
        <div className="flex flex-col pt-2 pr-1">
          <div className="relative mb-1 flex h-5 pl-7 font-mono text-[10px] text-neutral-500">
            {monthLabels.map((lbl, idx) => {
              const leftPadding = `${(lbl.colIndex / columns.length) * 100}%`;
              return (
                <div
                  key={idx}
                  className="absolute"
                  style={{ left: `calc(${leftPadding} + 28px)` }}
                >
                  {lbl.text}
                </div>
              );
            })}
          </div>

          <div className="flex gap-2">
            <div className="flex shrink-0 flex-col justify-between pt-0.5 font-mono text-[9px] text-neutral-500">
              <span>Mon</span>
              <span>Wed</span>
              <span>Fri</span>
            </div>

            <div
              className="grid min-w-0 flex-1 gap-[2px] sm:gap-[3px]"
              style={{
                gridTemplateColumns: `repeat(${columns.length}, minmax(0, 1fr))`,
              }}
            >
              {columns.map((col, colIdx) => (
                <div
                  key={colIdx}
                  className="flex flex-col gap-[2px] sm:gap-[3px]"
                >
                  {col.map((cell) => (
                    <div
                      key={cell.dateStr}
                      onMouseEnter={(e) => handleMouseEnter(e, cell)}
                      onMouseLeave={() => setHoveredDay(null)}
                      className={`aspect-square w-full cursor-pointer rounded-[2px] transition-colors sm:rounded-sm ${getColorClass(cell.count)}`}
                      style={{ contentVisibility: 'auto' }}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="relative mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.06] pt-4">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <div className="font-mono text-sm text-neutral-300">
            Active Days:{' '}
            <span className="ml-1 font-extrabold text-[#34d399]">
              {stats.activeDaysCount}
            </span>
          </div>
          <div className="font-mono text-sm text-neutral-300">
            Max Streak:{' '}
            <span className="ml-1 font-extrabold text-[#34d399]">
              {stats.maxStreak} days
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 font-mono text-xs text-neutral-400">
          <span>Less</span>
          <div
            className="h-2.5 w-2.5 shrink-0 rounded-sm border border-white/[0.02] bg-white/[0.025]"
            title="0"
          />
          <div
            className="h-2.5 w-2.5 shrink-0 rounded-sm border border-emerald-900/40 bg-emerald-950/70"
            title="1"
          />
          <div
            className="h-2.5 w-2.5 shrink-0 rounded-sm border border-emerald-700/40 bg-emerald-800/80"
            title="2"
          />
          <div
            className="h-2.5 w-2.5 shrink-0 rounded-sm border border-emerald-500/40 bg-emerald-600/90"
            title="3-4"
          />
          <div
            className="h-2.5 w-2.5 shrink-0 rounded-sm border border-emerald-300/40 bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.5)]"
            title="5+"
          />
          <span>More</span>
        </div>
      </div>

      {hoveredDay && (
        <div
          className="pointer-events-none fixed z-50 max-w-[90vw] min-w-[7rem] -translate-x-1/2 -translate-y-full transform rounded-xl border border-white/[0.08] bg-[#0e0c12]/95 px-3 py-2 text-center font-sans text-xs whitespace-nowrap text-neutral-100 shadow-[0_4px_24px_rgba(0,0,0,0.8)] backdrop-blur-md"
          style={{
            left: hoveredDay.x,
            top: hoveredDay.y - 4,
          }}
        >
          <div className="font-extrabold text-[#eae9fc]">
            {hoveredDay.count === 0
              ? 'No activity'
              : `${hoveredDay.count} submissions`}
          </div>
          <div className="mt-1 font-mono text-[11px] text-neutral-500">
            {hoveredDay.date}
          </div>
        </div>
      )}
    </div>
  );
}
