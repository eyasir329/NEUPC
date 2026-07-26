'use client';

import { useEffect, useState } from 'react';
import { Clock, PlayCircle, BookOpen, Check } from 'lucide-react';
import { GlassCard, WidgetHeader, WidgetCount } from './WidgetKit';

export function CourseWatchTimeWidget({ courses: initialCourses }) {
  const [courses, setCourses] = useState(initialCourses || []);
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [customMinutes, setCustomMinutes] = useState('30');

  const handleLogMinutes = (courseId, minutes) => {
    if (!courseId || minutes <= 0) return;
    setCourses((prev) =>
      prev.map((crs) => {
        if (crs.id === courseId) {
          const newMins = crs.totalMinutes + minutes;
          return { ...crs, totalMinutes: Math.min(newMins, crs.targetMinutes) };
        }
        return crs;
      })
    );
  };

  useEffect(() => {
    if (courses.length > 0 && !selectedCourseId) {
      setSelectedCourseId(courses[0].id);
    }
  }, [courses, selectedCourseId]);

  return (
    <GlassCard
      padding=""
      className="relative overflow-hidden p-5 sm:p-6"
      id="course-watch-widget"
    >
      <div className="pointer-events-none absolute -top-10 -right-10 h-32 w-32 rounded-full bg-emerald-500/8 blur-3xl" />
      <div className="relative space-y-4">
        <div className="flex items-center justify-between gap-3 border-b border-white/[0.06] pb-3">
          <div className="flex items-center gap-2.5">
            <BookOpen size={16} className="text-[#B6F36B]" />
            <h3 className="font-mono text-sm font-black tracking-widest text-[#B6F36B] uppercase">
              Course Watch Progress
            </h3>
          </div>
          <WidgetCount>{courses.length} active</WidgetCount>
        </div>

        {courses.length > 0 && (
          <div className="space-y-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3.5">
            <div className="flex items-center gap-1.5 font-sans text-[11px] font-bold tracking-wide text-neutral-400 uppercase">
              <PlayCircle size={13} className="animate-pulse text-emerald-400" />
              <span>Log study session</span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <select
                value={selectedCourseId}
                onChange={(e) => setSelectedCourseId(e.target.value)}
                className="cursor-pointer rounded-lg border border-white/[0.06] bg-[#151319] px-2.5 py-2 font-sans text-neutral-300 focus:border-[#B6F36B] focus:outline-none"
                id="course-log-select"
              >
                <option value="">Select course...</option>
                {courses.map((crs) => (
                  <option key={crs.id} value={crs.id}>
                    {crs.title}
                  </option>
                ))}
              </select>

              <div className="flex gap-1.5">
                <input
                  type="number"
                  min="1"
                  max="480"
                  value={customMinutes}
                  onChange={(e) => setCustomMinutes(e.target.value)}
                  placeholder="Mins"
                  className="w-16 rounded-lg border border-white/[0.06] bg-[#151319] px-2 py-2 text-center font-mono text-neutral-300 focus:border-[#B6F36B] focus:outline-none"
                  id="custom-minutes-input"
                />
                <button
                  type="button"
                  onClick={() => {
                    const mins = parseInt(customMinutes);
                    if (mins > 0) handleLogMinutes(selectedCourseId, mins);
                  }}
                  disabled={!selectedCourseId}
                  className="flex flex-1 items-center justify-center gap-1 rounded-lg bg-[#B6F36B] px-2 py-1.5 text-xs font-bold text-black transition-all hover:bg-[#c3f785] active:scale-95 disabled:opacity-40 disabled:hover:bg-[#B6F36B]"
                  id="log-session-btn"
                >
                  <Clock size={12} />
                  <span>Log</span>
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-0.5">
              <span className="font-mono text-[10px] text-neutral-500">Quick load:</span>
              <div className="flex gap-1">
                {[15, 30, 45, 60].map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    disabled={!selectedCourseId}
                    onClick={() => handleLogMinutes(selectedCourseId, mins)}
                    className="rounded-md border border-white/[0.04] bg-white/[0.03] px-2 py-0.5 font-mono text-[9px] font-bold text-neutral-400 transition hover:bg-white/[0.08] hover:text-white disabled:opacity-30 disabled:hover:bg-white/[0.03]"
                  >
                    +{mins}m
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="scrollbar-thin scrollbar-thumb-neutral-800 scrollbar-track-transparent max-h-[220px] space-y-3 overflow-y-auto pr-1">
          {courses.length === 0 ? (
            <div className="rounded-xl border border-dashed border-white/[0.06] py-6 text-center font-sans text-xs font-medium text-neutral-600">
              No courses listed.
            </div>
          ) : (
            courses.map((crs) => {
              const completedPercent = Math.min(
                Math.round((crs.totalMinutes / crs.targetMinutes) * 100),
                100
              );
              const totalHours = (crs.totalMinutes / 60).toFixed(1);
              const targetHours = (crs.targetMinutes / 60).toFixed(0);

              return (
                <div
                  key={crs.id}
                  className="group space-y-2 rounded-xl border border-white/[0.05] bg-white/[0.02] p-3 transition hover:border-[#B6F36B]/25 hover:bg-white/[0.04]"
                >
                  <div className="flex items-start justify-between gap-1.5">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="rounded-md border border-[#B6F36B]/15 bg-[#B6F36B]/10 px-1.5 py-0.2 font-mono text-[9px] font-bold text-[#B6F36B]">
                          {crs.platform}
                        </span>
                        {completedPercent >= 100 && (
                          <span className="flex items-center justify-center rounded-full bg-emerald-500/10 p-0.5 text-emerald-400">
                            <Check size={9} strokeWidth={4} />
                          </span>
                        )}
                      </div>
                      <h4 className="mt-1 truncate text-xs font-bold leading-tight text-neutral-200">
                        {crs.title}
                      </h4>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between font-mono text-[10px] text-neutral-500">
                      <span>{totalHours} hrs watched</span>
                      <span>
                        Goal: {targetHours} hrs ({completedPercent}%)
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full border border-white/[0.04] bg-[#1c1921]">
                      <div
                        className={`h-full transition-all duration-300 ${
                          completedPercent >= 100 ? 'bg-emerald-500' : 'bg-[#B6F36B]'
                        }`}
                        style={{ width: `${completedPercent}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <p className="text-center font-mono text-[10px] italic leading-normal text-neutral-500">
          Tracked lectures instantly map to the Course Watch Time heatmap.
        </p>
      </div>
    </GlassCard>
  );
}
