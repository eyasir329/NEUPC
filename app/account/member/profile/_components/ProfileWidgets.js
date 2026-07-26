/**
 * @file Presentational widgets for the redesigned member profile, ported
 *   from the developer-profile reference project and restyled to the
 *   existing NEUPC account design language (GlassCard, mono uppercase
 *   section headers, #B6F36B accent).
 *
 * These render demo data only — see demoProfileData.js.
 *
 * @module ProfileWidgets
 */

'use client';

import { useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  Briefcase,
  Check,
  Code2,
  ExternalLink,
  FlaskConical,
  GraduationCap,
  Heart,
  ListChecks,
  MapPin,
  PlayCircle,
  Star,
  Target,
  Trophy,
  Users,
} from 'lucide-react';
import { GlassCard } from '@/app/account/_components/ui';

/* ── Shared shell ─────────────────────────────────────────────────────── */

export function WidgetCard({ icon: Icon, title, action, children, className }) {
  return (
    <GlassCard className={`p-5 ${className || ''}`}>
      <div className="mb-4 flex items-center justify-between border-b border-white/[0.04] pb-2">
        <div className="flex items-center gap-2">
          {Icon && <Icon size={16} className="text-[#B6F36B]" />}
          <h3 className="font-mono text-xs font-semibold tracking-wider text-zinc-400 uppercase">
            {title}
          </h3>
        </div>
        {action}
      </div>
      {children}
    </GlassCard>
  );
}

const Tag = ({ children }) => (
  <span className="rounded border border-[#7C5CFF]/20 bg-[#7C5CFF]/10 px-1.5 py-0.5 font-mono text-[9.5px] text-[#c4b5fd] uppercase">
    {children}
  </span>
);

const fmtMonth = (value) => {
  if (!value || value === 'Present') return value || '';
  const d = new Date(value.length === 7 ? `${value}-01` : value);
  return Number.isNaN(d.getTime())
    ? value
    : d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
};

/* ── DSA progress per platform ────────────────────────────────────────── */

const BAR_COLORS = {
  easy: 'bg-emerald-400',
  medium: 'bg-amber-400',
  hard: 'bg-rose-500',
};

function DifficultyBar({ label, solved, total }) {
  const pct = total > 0 ? Math.round((solved / total) * 100) : 0;
  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between font-mono text-[10px]">
        <span className="text-zinc-500 uppercase">{label}</span>
        <span className="text-zinc-300">
          <strong className="text-white">{solved}</strong>
          <span className="text-zinc-600"> / {total}</span>
        </span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.05]">
        <div
          className={`h-full rounded-full transition-all duration-500 ${BAR_COLORS[label]}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export function DSAProgressCard({ dsa }) {
  const platforms = Object.keys(dsa);
  const [active, setActive] = useState(platforms[0]);
  const stats = dsa[active];
  const solved = stats.easy + stats.medium + stats.hard;
  const total = stats.easyTotal + stats.mediumTotal + stats.hardTotal;
  const pct = total > 0 ? Math.round((solved / total) * 100) : 0;

  const radius = 46;
  const circumference = 2 * Math.PI * radius;

  return (
    <WidgetCard
      icon={Code2}
      title="DSA Progress"
      action={
        <select
          value={active}
          onChange={(e) => setActive(e.target.value)}
          className="cursor-pointer rounded-lg border border-white/[0.06] bg-[#110f15] px-2 py-1 font-mono text-[10px] font-bold text-zinc-400 focus:outline-none"
        >
          {platforms.map((p) => (
            <option key={p} value={p} className="bg-zinc-900">
              {p}
            </option>
          ))}
        </select>
      }
    >
      <div className="flex items-center gap-5">
        <div className="relative flex shrink-0 items-center justify-center">
          <svg className="h-28 w-28 -rotate-90">
            <circle
              cx="56"
              cy="56"
              r={radius}
              className="stroke-neutral-800"
              strokeWidth="7"
              fill="transparent"
            />
            <circle
              cx="56"
              cy="56"
              r={radius}
              className="stroke-[#B6F36B] transition-all duration-500"
              strokeWidth="7"
              fill="transparent"
              strokeDasharray={circumference}
              strokeDashoffset={circumference - (pct / 100) * circumference}
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute flex flex-col items-center">
            <span className="font-mono text-2xl font-extrabold text-neutral-100">
              {solved}
            </span>
            <span className="font-mono text-[8px] tracking-widest text-zinc-500 uppercase">
              Solved
            </span>
          </div>
        </div>
        <div className="flex-1 space-y-3">
          <DifficultyBar label="easy" solved={stats.easy} total={stats.easyTotal} />
          <DifficultyBar label="medium" solved={stats.medium} total={stats.mediumTotal} />
          <DifficultyBar label="hard" solved={stats.hard} total={stats.hardTotal} />
        </div>
      </div>
    </WidgetCard>
  );
}

/* ── Subject mastery ──────────────────────────────────────────────────── */

const SUBJECT_COLORS = {
  emerald: 'bg-emerald-400',
  sky: 'bg-sky-400',
  amber: 'bg-amber-400',
  indigo: 'bg-indigo-400',
  rose: 'bg-rose-400',
  purple: 'bg-purple-400',
};

export function SubjectMasteryWidget({ subjects }) {
  return (
    <WidgetCard icon={Target} title="Subject Mastery">
      <div className="space-y-2.5">
        {subjects.map((s) => (
          <div key={s.id}>
            <div className="mb-1 flex items-baseline justify-between gap-2">
              <span className="truncate text-[11px] text-zinc-300">{s.name}</span>
              <span className="shrink-0 font-mono text-[10px] font-bold text-zinc-400">
                {s.percentage}%
              </span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.05]">
              <div
                className={`h-full rounded-full transition-all duration-500 ${SUBJECT_COLORS[s.color] || 'bg-zinc-400'}`}
                style={{ width: `${s.percentage}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </WidgetCard>
  );
}

/* ── Multi-platform submission heatmap ────────────────────────────────── */

export function MultiPlatformHeatmap({ activity }) {
  const platforms = Object.keys(activity);
  const [active, setActive] = useState(platforms[0]);

  const { cols, total } = useMemo(() => {
    const map = activity[active] || {};
    const cells = [];
    const today = new Date();
    const totalCells = 53 * 7;
    const start = new Date(today);
    start.setDate(today.getDate() - (totalCells - 1));

    let sum = 0;
    for (let i = 0; i < totalCells; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      const dateStr = d.toISOString().split('T')[0];
      const count = map[dateStr] || 0;
      sum += count;
      cells.push({ dateStr, count });
    }

    const grouped = [];
    for (let i = 0; i < cells.length; i += 7) grouped.push(cells.slice(i, i + 7));
    return { cols: grouped, total: sum };
  }, [activity, active]);

  const color = (count) => {
    if (count === 0)
      return 'bg-white/[0.02] hover:bg-white/[0.08] border border-white/[0.01]';
    if (count === 1)
      return 'bg-emerald-950/70 hover:bg-emerald-900 border border-emerald-900/30';
    if (count === 2)
      return 'bg-emerald-800/80 hover:bg-emerald-700 border border-emerald-700/30';
    if (count <= 4)
      return 'bg-emerald-600/90 hover:bg-emerald-500 border border-emerald-500/30';
    return 'bg-emerald-400 border border-emerald-300/40 shadow-[0_0_10px_rgba(52,211,153,0.3)]';
  };

  return (
    <WidgetCard
      icon={Code2}
      title="Submission Activity"
      action={
        <span className="font-mono text-[10px] text-zinc-500">
          Total: <strong className="text-[#B6F36B]">{total}</strong>
        </span>
      }
    >
      <div className="mb-3 flex flex-wrap gap-1.5">
        {platforms.map((p) => (
          <button
            key={p}
            onClick={() => setActive(p)}
            className={`cursor-pointer rounded-lg px-2.5 py-1 font-mono text-[10px] font-bold transition ${
              active === p
                ? 'bg-[#B6F36B]/15 text-[#B6F36B] ring-1 ring-[#B6F36B]/30'
                : 'text-zinc-500 hover:bg-white/[0.04] hover:text-zinc-300'
            }`}
          >
            {p}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto pb-2">
        <div className="flex min-w-[640px] gap-[3px]">
          {cols.map((col, i) => (
            <div key={i} className="flex flex-col gap-[3px]">
              {col.map((cell, j) => (
                <div
                  key={j}
                  className={`h-[10px] w-[10px] rounded-sm transition-colors ${color(cell.count)}`}
                  title={`${cell.dateStr}: ${cell.count}`}
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-end gap-2 border-t border-white/[0.03] pt-3 font-mono text-[10px] text-zinc-500">
        <span>Less</span>
        <div className="h-[10px] w-[10px] rounded-sm bg-white/[0.02]" />
        <div className="h-[10px] w-[10px] rounded-sm bg-emerald-950/70" />
        <div className="h-[10px] w-[10px] rounded-sm bg-emerald-800/80" />
        <div className="h-[10px] w-[10px] rounded-sm bg-emerald-600/90" />
        <div className="h-[10px] w-[10px] rounded-sm bg-emerald-400" />
        <span>More</span>
      </div>
    </WidgetCard>
  );
}

/* ── Career objective ─────────────────────────────────────────────────── */

export function CareerObjectiveWidget({ text }) {
  return (
    <WidgetCard icon={Target} title="Career Objective">
      <p className="text-[11.5px] leading-relaxed text-zinc-300">{text}</p>
    </WidgetCard>
  );
}

/* ── Education ────────────────────────────────────────────────────────── */

export function EducationWidget({ education }) {
  return (
    <WidgetCard icon={GraduationCap} title="Educational Qualifications">
      <div className="relative space-y-4 border-l border-white/[0.06] pl-4">
        {education.map((e) => (
          <div key={e.id} className="relative">
            <span className="absolute top-1.5 -left-[21px] h-2 w-2 rounded-full bg-[#B6F36B]" />
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-xs font-bold text-zinc-200">
                {e.institution}
              </span>
              <span className="shrink-0 font-mono text-[9.5px] text-zinc-500">
                {e.period}
              </span>
            </div>
            <div className="mt-0.5 text-[11px] text-zinc-400">{e.degree}</div>
            <div className="mt-0.5 font-mono text-[10px] text-[#B6F36B]/80">
              {e.result}
            </div>
          </div>
        ))}
      </div>
    </WidgetCard>
  );
}

/* ── Work experience ──────────────────────────────────────────────────── */

export function WorkExperienceWidget({ items }) {
  return (
    <WidgetCard icon={Briefcase} title="Professional Experience">
      <div className="space-y-5">
        {items.map((w) => (
          <div key={w.id} className="border-l border-white/[0.06] pl-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="text-xs font-bold text-zinc-200">{w.role}</span>
              <span className="font-mono text-[9.5px] text-zinc-500">
                {fmtMonth(w.startDate)} — {fmtMonth(w.endDate) || 'Present'}
              </span>
            </div>
            <div className="mt-0.5 text-[10.5px] font-medium text-zinc-500">
              {[w.company, w.type, w.location].filter(Boolean).join(' · ')}
            </div>
            <ul className="mt-2 space-y-1">
              {w.description.map((d, i) => (
                <li
                  key={i}
                  className="flex gap-2 text-[11px] leading-relaxed text-zinc-400"
                >
                  <span className="mt-[3px] text-[#B6F36B]">▹</span>
                  {d}
                </li>
              ))}
            </ul>
            {w.skills?.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {w.skills.map((s, i) => (
                  <Tag key={i}>{s}</Tag>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </WidgetCard>
  );
}

/* ── Research & publications ──────────────────────────────────────────── */

const STATUS_STYLES = {
  Published: 'border-emerald-500/25 bg-emerald-500/10 text-emerald-400',
  Accepted: 'border-sky-500/25 bg-sky-500/10 text-sky-400',
  'Under Review': 'border-amber-500/25 bg-amber-500/10 text-amber-400',
  'In Preparation': 'border-zinc-500/25 bg-zinc-500/10 text-zinc-400',
};

export function ResearchWidget({ research, publications }) {
  return (
    <WidgetCard icon={FlaskConical} title="Research & Publications">
      <div className="space-y-5">
        {research.map((r) => (
          <div key={r.id} className="border-l border-white/[0.06] pl-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="text-xs font-bold text-zinc-200">{r.role}</span>
              <span className="font-mono text-[9.5px] text-zinc-500">
                {r.startDate} — {r.endDate || 'Present'}
              </span>
            </div>
            <div className="mt-0.5 text-[10.5px] font-medium text-zinc-500">
              {r.institution}
            </div>
            {r.supervisor && (
              <div className="mt-0.5 text-[10px] text-zinc-600 italic">
                Supervisor: {r.supervisor}
              </div>
            )}
            <ul className="mt-2 space-y-1">
              {r.description.map((d, i) => (
                <li
                  key={i}
                  className="flex gap-2 text-[11px] leading-relaxed text-zinc-400"
                >
                  <span className="mt-[3px] text-[#B6F36B]">▹</span>
                  {d}
                </li>
              ))}
            </ul>
            {r.skills?.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {r.skills.map((s, i) => (
                  <Tag key={i}>{s}</Tag>
                ))}
              </div>
            )}
          </div>
        ))}

        <div className="space-y-3 border-t border-white/[0.04] pt-4">
          <span className="block font-mono text-[10px] font-bold text-zinc-500 uppercase">
            Publications
          </span>
          {publications.map((p) => (
            <div
              key={p.id}
              className="rounded-xl border border-white/[0.03] bg-white/[0.01] p-3"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="text-[11.5px] font-bold text-zinc-200">
                  {p.title}
                </span>
                <span
                  className={`shrink-0 rounded border px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase ${
                    STATUS_STYLES[p.status] || STATUS_STYLES['In Preparation']
                  }`}
                >
                  {p.status}
                </span>
              </div>
              <div className="mt-1 text-[10px] text-zinc-500 italic">
                {p.authors}
              </div>
              <div className="mt-0.5 text-[10.5px] text-zinc-400">
                {p.journalOrConference} · {p.date}
              </div>
              {p.description && (
                <p className="mt-1.5 text-[10.5px] leading-relaxed text-zinc-500">
                  {p.description}
                </p>
              )}
              {p.doiOrUrl && (
                <a
                  href={p.doiOrUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1.5 inline-flex items-center gap-1 font-mono text-[10px] text-[#B6F36B]/70 hover:text-[#B6F36B]"
                >
                  <ExternalLink size={9} /> View publication
                </a>
              )}
            </div>
          ))}
        </div>
      </div>
    </WidgetCard>
  );
}

/* ── Projects ─────────────────────────────────────────────────────────── */

export function ProjectsWidget({ projects }) {
  return (
    <WidgetCard icon={Code2} title="Featured Projects">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {projects.map((p) => (
          <a
            key={p.id}
            href={p.url}
            target="_blank"
            rel="noreferrer"
            className="group flex flex-col rounded-xl border border-white/[0.04] bg-white/[0.02] p-3.5 transition-all hover:border-[#B6F36B]/30 hover:bg-white/[0.04]"
          >
            <div className="flex items-start justify-between gap-2">
              <span className="text-xs font-bold text-zinc-200 group-hover:text-white">
                {p.title}
              </span>
              {p.stars != null && (
                <span className="flex shrink-0 items-center gap-1 font-mono text-[10px] text-amber-400">
                  <Star size={10} /> {p.stars}
                </span>
              )}
            </div>
            <p className="mt-1.5 flex-1 text-[10.5px] leading-relaxed text-zinc-500">
              {p.desc}
            </p>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {p.tags.map((t, i) => (
                <Tag key={i}>{t}</Tag>
              ))}
            </div>
          </a>
        ))}
      </div>
    </WidgetCard>
  );
}

/* ── Offline participation ────────────────────────────────────────────── */

const TYPE_STYLES = {
  ICPC: 'border-rose-500/25 bg-rose-500/10 text-rose-400',
  IUPC: 'border-sky-500/25 bg-sky-500/10 text-sky-400',
  Hackathon: 'border-amber-500/25 bg-amber-500/10 text-amber-400',
  CTF: 'border-purple-500/25 bg-purple-500/10 text-purple-400',
};

export function OfflineParticipationWidget({ items }) {
  return (
    <WidgetCard icon={Trophy} title="Championships & Offline Contests">
      <div className="space-y-3">
        {items.map((o) => (
          <div
            key={o.id}
            className="flex items-start justify-between gap-3 rounded-xl border border-white/[0.03] bg-white/[0.01] p-3"
          >
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-zinc-200">
                  {o.event}
                </span>
                <span
                  className={`rounded border px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase ${
                    TYPE_STYLES[o.type] ||
                    'border-zinc-500/25 bg-zinc-500/10 text-zinc-400'
                  }`}
                >
                  {o.type}
                </span>
              </div>
              <div className="mt-0.5 text-[10.5px] text-zinc-500">{o.role}</div>
              {o.venue && (
                <div className="mt-0.5 flex items-center gap-1 text-[10px] text-zinc-600">
                  <MapPin size={9} /> {o.venue}
                </div>
              )}
            </div>
            <div className="shrink-0 text-right">
              <div className="font-mono text-[11px] font-bold text-[#B6F36B]">
                {o.rank}
              </div>
              <div className="font-mono text-[10px] text-zinc-500">
                {fmtMonth(o.date)}
              </div>
            </div>
          </div>
        ))}
      </div>
    </WidgetCard>
  );
}

/* ── Contests, achievements, certificates ─────────────────────────────── */

export function ContestsWidget({ contests }) {
  return (
    <WidgetCard icon={Trophy} title="Online Rated Contests">
      <div className="overflow-x-auto">
        <table className="w-full text-left font-mono text-xs">
          <thead>
            <tr className="border-b border-white/[0.06] text-zinc-500">
              <th className="px-1 py-2 text-[9px] font-bold tracking-wider uppercase">
                Host
              </th>
              <th className="px-1 py-2 text-[9px] font-bold tracking-wider uppercase">
                Contest
              </th>
              <th className="px-1 py-2 text-right text-[9px] font-bold tracking-wider uppercase">
                Rank
              </th>
              <th className="px-1 py-2 text-right text-[9px] font-bold tracking-wider uppercase">
                Δ
              </th>
            </tr>
          </thead>
          <tbody>
            {contests.map((c) => (
              <tr
                key={c.id}
                className="border-b border-white/[0.03] hover:bg-white/[0.01]"
              >
                <td className="px-1 py-2.5 font-bold text-zinc-400">{c.host}</td>
                <td className="px-1 py-2.5 text-zinc-200">{c.name}</td>
                <td className="px-1 py-2.5 text-right text-zinc-400">
                  {c.rank}
                </td>
                <td className="px-1 py-2.5 text-right font-bold text-emerald-400">
                  {c.rating}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </WidgetCard>
  );
}

export function AchievementsWidget({ achievements }) {
  return (
    <WidgetCard icon={Award} title="Honors & Achievements">
      <div className="space-y-3">
        {achievements.map((a) => (
          <div
            key={a.id}
            className="rounded-xl border border-white/[0.03] bg-white/[0.01] p-3"
          >
            <div className="flex items-start justify-between gap-3">
              <span className="text-xs font-bold text-zinc-200">{a.title}</span>
              <span className="shrink-0 font-mono text-[10px] text-zinc-500">
                {fmtMonth(a.date)}
              </span>
            </div>
            <div className="mt-0.5 text-[10px] font-medium text-zinc-500">
              {a.issuer}
            </div>
            {a.description && (
              <p className="mt-1 text-[10.5px] leading-relaxed text-zinc-500">
                {a.description}
              </p>
            )}
          </div>
        ))}
      </div>
    </WidgetCard>
  );
}

export function CertificatesWidget({ certificates }) {
  return (
    <WidgetCard icon={BookOpen} title="Professional Certifications">
      <div className="space-y-3">
        {certificates.map((c) => (
          <div
            key={c.id}
            className="flex items-start justify-between gap-3 rounded-xl border border-white/[0.03] bg-white/[0.01] p-3"
          >
            <div className="min-w-0">
              <div className="text-xs font-bold text-zinc-200">{c.title}</div>
              <div className="mt-0.5 text-[10px] font-medium text-zinc-500">
                {c.issuer}
              </div>
              {c.url && (
                <a
                  href={c.url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1 inline-flex items-center gap-1 font-mono text-[10px] text-[#B6F36B]/70 hover:text-[#B6F36B]"
                >
                  <ExternalLink size={9} /> Verify
                </a>
              )}
            </div>
            <span className="shrink-0 font-mono text-[10px] text-zinc-500">
              {fmtMonth(c.date)}
            </span>
          </div>
        ))}
      </div>
    </WidgetCard>
  );
}

/* ── References ───────────────────────────────────────────────────────── */

export function ReferencesWidget({ references }) {
  return (
    <WidgetCard icon={Users} title="Professional References">
      <div className="space-y-3">
        {references.map((r) => (
          <div
            key={r.id}
            className="rounded-xl border border-white/[0.03] bg-white/[0.01] p-3"
          >
            <div className="text-xs font-bold text-zinc-200">{r.name}</div>
            <div className="mt-0.5 text-[10.5px] text-zinc-500">
              {r.designation}
            </div>
            <div className="mt-0.5 text-[10px] text-zinc-600">
              {r.institution}
            </div>
            <div className="mt-1.5 font-mono text-[10px] text-zinc-400">
              {r.email}
              {r.phone && ` · ${r.phone}`}
            </div>
          </div>
        ))}
      </div>
    </WidgetCard>
  );
}

/* ── Hobbies & extracurriculars ───────────────────────────────────────── */

export function InterestsWidget({ extracurriculars, hobbies }) {
  return (
    <WidgetCard icon={Heart} title="Interests & Activities">
      <div className="space-y-4">
        <div>
          <span className="mb-2 block font-mono text-[10px] font-bold text-zinc-500 uppercase">
            Extracurricular Activities
          </span>
          <ul className="space-y-1.5">
            {extracurriculars.map((e, i) => (
              <li key={i} className="flex gap-2 text-[11px] text-zinc-300">
                <span className="mt-[3px] text-[#B6F36B]">▹</span>
                {e}
              </li>
            ))}
          </ul>
        </div>
        <div className="border-t border-white/[0.04] pt-4">
          <span className="mb-2 block font-mono text-[10px] font-bold text-zinc-500 uppercase">
            Hobbies
          </span>
          <div className="flex flex-wrap gap-1.5">
            {hobbies.map((h, i) => (
              <span
                key={i}
                className="rounded border border-[#B6F36B]/15 bg-[#B6F36B]/5 px-2 py-0.5 text-[10px] font-semibold text-[#B6F36B]/80"
              >
                {h}
              </span>
            ))}
          </div>
        </div>
      </div>
    </WidgetCard>
  );
}

/* ── Daily todo ───────────────────────────────────────────────────────── */

export function DailyTodoWidget({ todos: initialTodos }) {
  const [todos, setTodos] = useState(initialTodos);
  const done = todos.filter((t) => t.completed).length;

  return (
    <WidgetCard
      icon={ListChecks}
      title="Daily Goals"
      action={
        <span className="font-mono text-[10px] text-zinc-500">
          <strong className="text-[#B6F36B]">{done}</strong> / {todos.length}
        </span>
      }
    >
      <div className="space-y-1.5">
        {todos.map((t) => (
          <button
            key={t.id}
            onClick={() =>
              setTodos((prev) =>
                prev.map((x) =>
                  x.id === t.id ? { ...x, completed: !x.completed } : x
                )
              )
            }
            className="flex w-full cursor-pointer items-start gap-2.5 rounded-lg p-1.5 text-left transition hover:bg-white/[0.03]"
          >
            <span
              className={`mt-[1px] flex size-3.5 shrink-0 items-center justify-center rounded border transition ${
                t.completed
                  ? 'border-[#B6F36B] bg-[#B6F36B]'
                  : 'border-white/20 bg-transparent'
              }`}
            >
              {t.completed && <Check size={9} className="text-black" />}
            </span>
            <span
              className={`text-[11px] leading-snug ${
                t.completed ? 'text-zinc-600 line-through' : 'text-zinc-300'
              }`}
            >
              {t.text}
            </span>
          </button>
        ))}
      </div>
    </WidgetCard>
  );
}

/* ── Course watch time ────────────────────────────────────────────────── */

export function CourseWatchTimeWidget({ courses }) {
  const fmtHrs = (m) => `${Math.floor(m / 60)}h ${m % 60}m`;

  return (
    <WidgetCard icon={PlayCircle} title="Course Watch Time">
      <div className="space-y-3.5">
        {courses.map((c) => {
          const pct = Math.min(
            100,
            Math.round((c.totalMinutes / c.targetMinutes) * 100)
          );
          return (
            <div key={c.id}>
              <div className="mb-1 flex items-baseline justify-between gap-2">
                <span className="truncate text-[11px] text-zinc-300">
                  {c.title}
                </span>
                <span className="shrink-0 font-mono text-[9.5px] text-zinc-500">
                  {fmtHrs(c.totalMinutes)} / {fmtHrs(c.targetMinutes)}
                </span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.05]">
                <div
                  className="h-full rounded-full bg-sky-400 transition-all duration-500"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <div className="mt-0.5 font-mono text-[9px] text-zinc-600">
                {c.platform}
              </div>
            </div>
          );
        })}
      </div>
    </WidgetCard>
  );
}

/* ── CP platform rating strip ─────────────────────────────────────────── */

export function PlatformStrip({ profiles }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {profiles.map((p) => (
        <a
          key={p.id}
          href={p.url}
          target="_blank"
          rel="noreferrer"
          className="group relative flex items-center justify-between overflow-hidden rounded-2xl border border-white/[0.05] bg-[#0c0e16]/60 p-4 transition-all duration-300 hover:-translate-y-1 hover:border-[#B6F36B]/30"
        >
          <div className="min-w-0 flex-1 space-y-1.5 text-left">
            <span className="font-mono text-[9px] font-bold tracking-widest text-neutral-500 uppercase">
              {p.platform}
            </span>
            <div className="flex min-w-0 items-center gap-1.5 text-sm font-bold text-white">
              <span className="truncate">{p.handle}</span>
              <ExternalLink
                size={10}
                className="shrink-0 text-neutral-500 opacity-60 group-hover:text-[#B6F36B]"
              />
            </div>
            <div
              className="font-mono text-[11px] font-bold"
              style={{ color: p.color }}
            >
              {p.rating}
            </div>
            <div className="flex items-center gap-1.5 font-mono text-[10px] text-neutral-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Solved: <strong className="text-neutral-200">{p.solved}</strong>
            </div>
          </div>
          <div className="ml-2 text-4xl font-black text-white/[0.06] select-none transition-all group-hover:scale-110 group-hover:text-white/[0.12]">
            {p.platform.slice(0, 2).toUpperCase()}
          </div>
        </a>
      ))}
    </div>
  );
}
