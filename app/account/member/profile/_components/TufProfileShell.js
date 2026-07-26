/**
 * @file TUF-inspired single-column profile shell for the member profile.
 *
 *   Mirrors takeUforward's profile layout (centered identity header →
 *   coding profile tiles → DSA progress hero → activity heatmap → subjects
 *   → skills → contests → projects → achievements/certifications →
 *   research/experience → more details) while keeping every existing widget
 *   intact under the hood. NEUPC's #B6F36B lime accent is preserved on
 *   section headings, active states, and highlights.
 *
 *   Demo data only — see demoProfileData.js.
 *
 * @module TufProfileShell
 */

'use client';

import { useState } from 'react';
import {
  Activity,
  Award,
  BadgeCheck,
  Briefcase,
  Check,
  Code2,
  Copy,
  Edit3,
  ExternalLink,
  Facebook,
  Flag,
  Github,
  GraduationCap,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  Sparkles,
  Twitter,
  Trophy,
  Zap,
} from 'lucide-react';
import { GlassCard, PageShell } from '@/app/account/_components/ui';
import UserAvatar from '@/app/account/_components/UserAvatar';
import { cn } from '@/app/_lib/utils/utils';
import { DEMO_PROFILE } from './demoProfileData';
import { WidgetHeader } from './widgets/WidgetKit';

import { SubmissionHeatmap } from './widgets/SubmissionHeatmap';
import { SubjectMasteryWidget } from './widgets/SubjectMasteryWidget';
import { TopicStatisticsWidget } from './widgets/TopicStatisticsWidget';
import { ContestCredentialsWidget } from './widgets/ContestCredentialsWidget';
import { AchievementsWidget } from './widgets/AchievementsWidget';
import { WorkExperienceWidget } from './widgets/WorkExperienceWidget';
import { ResearchAndPublicationsWidget } from './widgets/ResearchAndPublicationsWidget';
import { OfflineParticipationWidget } from './widgets/OfflineParticipationWidget';
import { ProjectsWidget } from './widgets/ProjectsWidget';
import { CredentialsAndCommunityWidget } from './widgets/CredentialsAndCommunityWidget';
import { ExtracurricularAndHobbiesWidget } from './widgets/ExtracurricularAndHobbiesWidget';

import { CareerObjectiveSidebarWidget } from './widgets/CareerObjectiveSidebarWidget';
import { HobbiesAndInterestsWidget } from './widgets/HobbiesAndInterestsWidget';
import { EducationalQualificationsWidget } from './widgets/EducationalQualificationsWidget';
import { ReferencesSidebarWidget } from './widgets/ReferencesSidebarWidget';

/** Identity card: compact, action-oriented profile summary. */
function TufIdentityHeader({ user, isEditable = false, isOnline = true }) {
  const p = DEMO_PROFILE;
  const name = user?.full_name || user?.name || p.name;
  const username = user?.username || p.username;
  const bio = user?.bio || p.bio;
  const university = user?.university || p.university;
  const degree = user?.degree || p.degree;
  const avatarSrc = user?.avatar_url || user?.image || p.avatarUrl;
  const [copiedValue, setCopiedValue] = useState(null);

  const academicRows = [
    p.department && { label: 'Department', value: p.department },
    p.session && { label: 'Session', value: p.session },
    p.studentId && { label: 'Student ID', value: p.studentId },
    p.cgpa && { label: 'CGPA', value: p.cgpa },
  ].filter(Boolean);

  const contactRows = [
    user?.email && {
      icon: Mail,
      label: 'Email',
      value: user.email,
      href: `mailto:${user.email}`,
    },
    (user?.phone || p.phone) && {
      icon: Phone,
      label: 'Phone',
      value: user?.phone || p.phone,
      href: `tel:${user?.phone || p.phone}`,
    },
    p.location && {
      icon: MapPin,
      label: 'Location',
      value: p.location,
      href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.location)}`,
    },
  ].filter(Boolean);

  const socialLinks = [
    p.socials?.github && {
      icon: Github,
      name: 'GitHub',
      href: p.socials.github,
      label: p.socials.github.replace('https://github.com/', ''),
      hover: 'hover:border-white/20 hover:bg-white/[0.08] hover:text-white',
    },
    p.socials?.linkedin && {
      icon: Linkedin,
      name: 'LinkedIn',
      href: p.socials.linkedin,
      label: p.socials.linkedin
        .replace('https://linkedin.com/in/', '')
        .replace(/\/$/, ''),
      hover:
        'hover:border-[#0077b5]/50 hover:bg-[#0077b5]/15 hover:text-[#4db5e8]',
    },
    p.socials?.twitter && {
      icon: Twitter,
      name: 'X',
      href: `https://x.com/${p.socials.twitter}`,
      label: `@${p.socials.twitter}`,
      hover: 'hover:border-sky-500/50 hover:bg-sky-500/15 hover:text-sky-400',
    },
    p.socials?.facebook && {
      icon: Facebook,
      name: 'Facebook',
      href: `https://facebook.com/${p.socials.facebook}`,
      label: p.socials.facebook,
      hover:
        'hover:border-[#1877f2]/50 hover:bg-[#1877f2]/15 hover:text-[#4d94ff]',
    },
  ].filter(Boolean);

  const copyToClipboard = async (value) => {
    if (!navigator?.clipboard) return;
    await navigator.clipboard.writeText(value);
    setCopiedValue(value);
    window.setTimeout(() => setCopiedValue(null), 1600);
  };

  return (
    <GlassCard
      padding=""
      className="group relative overflow-hidden border-white/[0.08] bg-[#0c0d11]"
      id="tuf-identity"
    >
      {/* A restrained accent line gives the card a clear top edge without
          competing with the identity content. */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-[#B6F36B] via-sky-400/70 to-transparent" />
      <div className="pointer-events-none absolute -top-28 -right-28 h-64 w-64 rounded-full bg-[#B6F36B]/[0.06] blur-3xl transition-opacity duration-500 group-hover:bg-[#B6F36B]/[0.1]" />

      {/* Every breakpoint below is a container query against .profile-sidebar,
          not the viewport. This card lives in an 18–20rem column, so viewport
          `sm:`/`lg:` fired while the column was still ~320px wide — producing a
          horizontal row, a 4-up grid and a 3xl heading inside a narrow rail. */}
      <div className="relative p-5 @md/profile-sidebar:p-6 @2xl/profile-sidebar:p-7">
        <div className="flex flex-col gap-6 @md/profile-sidebar:flex-row @md/profile-sidebar:items-start">
          {/* Avatar and concise account state */}
          <div className="flex shrink-0 items-center gap-4 @md/profile-sidebar:block">
            <div className="relative">
              <div className="rounded-full bg-gradient-to-br from-[#B6F36B] via-sky-400 to-violet-500 p-[2px] shadow-[0_0_28px_rgba(182,243,107,0.16)]">
                <div className="rounded-full bg-[#0c0d11] p-[3px]">
                  <UserAvatar
                    session={{
                      name,
                      email: user?.email,
                      avatar_url: avatarSrc,
                      image: avatarSrc,
                    }}
                    userId={user?.id}
                    size="xl"
                  />
                </div>
              </div>
              <span
                className={`absolute right-1 bottom-1 flex h-5 w-5 items-center justify-center rounded-full border-4 border-[#0c0d11] ${
                  isOnline ? 'bg-emerald-400' : 'bg-neutral-600'
                }`}
                title={isOnline ? 'Online now' : 'Offline'}
                aria-label={isOnline ? 'Online now' : 'Offline'}
              />
            </div>

            <div className="@md/profile-sidebar:mt-3 @md/profile-sidebar:text-center">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-300 @md/profile-sidebar:justify-center">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    isOnline ? 'bg-emerald-400' : 'bg-neutral-600'
                  }`}
                />
                {isOnline ? 'Available' : 'Away'}
              </div>
              <div className="mt-1 font-mono text-[11px] tracking-wide text-neutral-500">
                MEMBER PROFILE
              </div>
            </div>
          </div>

          {/* Identity and primary action */}
          <div className="min-w-0 flex-1">
            <div className="flex flex-col gap-4 @2xl/profile-sidebar:flex-row @2xl/profile-sidebar:items-start @2xl/profile-sidebar:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl font-bold tracking-tight text-white @md/profile-sidebar:text-2xl @2xl/profile-sidebar:text-3xl">
                    {name}
                  </h1>
                  <span
                    className="inline-flex items-center gap-1 rounded-full border border-sky-400/20 bg-sky-400/10 px-2 py-1 text-[11px] font-semibold text-sky-300"
                    title="Verified NEUPC member"
                  >
                    <BadgeCheck size={12} />
                    Verified
                  </span>
                </div>

                <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="font-mono text-xs font-semibold text-[#B6F36B]">
                    @{username}
                  </span>
                  <span className="hidden h-1 w-1 rounded-full bg-neutral-700 @md/profile-sidebar:block" />
                  <span className="text-xs text-neutral-500">NEUPC Member</span>
                </div>

                {bio && (
                  <p className="mt-4 max-w-2xl text-sm leading-6 text-neutral-300">
                    {bio}
                  </p>
                )}
              </div>

              {isEditable && (
                <button
                  type="button"
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.04] px-3.5 py-2 text-xs font-semibold text-neutral-200 transition hover:border-[#B6F36B]/40 hover:bg-[#B6F36B]/10 hover:text-[#B6F36B] focus-visible:ring-2 focus-visible:ring-[#B6F36B]/50 focus-visible:outline-none"
                >
                  <Edit3 size={13} />
                  Edit profile
                </button>
              )}
            </div>

            {/* Academic affiliation */}
            {(university || degree) && (
              <div className="mt-5 flex items-start gap-3 rounded-xl border border-white/[0.06] bg-white/[0.025] p-3.5">
                <div className="mt-0.5 shrink-0 rounded-lg border border-[#B6F36B]/20 bg-[#B6F36B]/10 p-2 text-[#B6F36B]">
                  <GraduationCap size={16} />
                </div>
                <div className="min-w-0">
                  {university && (
                    <p className="truncate text-sm font-semibold text-neutral-100">
                      {university}
                    </p>
                  )}
                  {degree && (
                    <p className="mt-0.5 text-xs leading-5 text-neutral-400">
                      {degree}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Contact and social actions */}
            <div className="mt-4 flex flex-col gap-3 border-t border-white/[0.06] pt-4 @3xl/profile-sidebar:flex-row @3xl/profile-sidebar:items-center @3xl/profile-sidebar:justify-between">
              {contactRows.length > 0 && (
                <div className="flex min-w-0 flex-wrap gap-x-4 gap-y-2">
                  {contactRows.map(({ icon: Icon, label, value, href }) => (
                    <div
                      key={value}
                      className="group/contact flex w-full min-w-0 items-center gap-1.5 @3xl/profile-sidebar:w-auto"
                    >
                      <Icon size={13} className="shrink-0 text-neutral-500" />
                      <a
                        href={href}
                        className="min-w-0 flex-1 truncate text-xs text-neutral-400 transition hover:text-[#B6F36B] focus-visible:ring-1 focus-visible:ring-[#B6F36B]/60 focus-visible:outline-none @3xl/profile-sidebar:max-w-[16rem] @3xl/profile-sidebar:flex-none"
                        title={`${label}: ${value}`}
                      >
                        {value}
                      </a>
                      {(label === 'Email' || label === 'Phone') && (
                        // Always visible on touch devices — a hover-only reveal
                        // is unreachable there. Hover just adds emphasis.
                        <button
                          type="button"
                          onClick={() => copyToClipboard(value)}
                          className="shrink-0 rounded p-1 text-neutral-600 transition hover:bg-white/[0.06] hover:text-neutral-300 focus-visible:ring-1 focus-visible:ring-[#B6F36B]/60 focus-visible:outline-none"
                          title={`Copy ${label.toLowerCase()}`}
                          aria-label={`Copy ${label.toLowerCase()}`}
                        >
                          {copiedValue === value ? (
                            <Check size={11} className="text-emerald-400" />
                          ) : (
                            <Copy size={11} />
                          )}
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {socialLinks.length > 0 && (
                <nav
                  className="flex shrink-0 flex-wrap items-center gap-1.5"
                  aria-label="Social profiles"
                >
                  {socialLinks.map(
                    ({ icon: Icon, name: socialName, href, label, hover }) => (
                      // 36px min touch target; the handle text only appears once
                      // the column is genuinely wide enough to hold it.
                      <a
                        key={href}
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={`${socialName}: ${label}`}
                        aria-label={`${socialName}: ${label}`}
                        className={`inline-flex h-9 min-w-9 items-center justify-center gap-1.5 rounded-lg border border-white/[0.06] bg-white/[0.025] px-2.5 text-neutral-400 transition focus-visible:ring-2 focus-visible:ring-[#B6F36B]/50 focus-visible:outline-none ${hover}`}
                      >
                        <Icon size={14} className="shrink-0" />
                        <span className="hidden max-w-24 truncate font-mono text-[11px] @2xl/profile-sidebar:inline">
                          {label}
                        </span>
                        <ExternalLink
                          size={10}
                          className="hidden shrink-0 opacity-50 @2xl/profile-sidebar:inline"
                        />
                      </a>
                    )
                  )}
                </nav>
              )}
            </div>
          </div>
        </div>

        {/* Academic facts — a compact, scannable footer */}
        {academicRows.length > 0 && (
          /* Single column in a narrow rail: at 288px a 4-up grid leaves ~60px
             per cell, which truncates every value to a few characters. */
          <dl className="mt-6 grid grid-cols-1 gap-x-4 gap-y-3 border-t border-white/[0.06] pt-5 @xs/profile-sidebar:grid-cols-2 @3xl/profile-sidebar:grid-cols-4">
            {academicRows.map(({ label, value }) => (
              <div key={label} className="min-w-0">
                <dt className="font-mono text-[11px] font-semibold tracking-[0.12em] text-neutral-500 uppercase">
                  {label}
                </dt>
                <dd
                  className="mt-1 text-xs font-semibold break-words text-neutral-200"
                  title={String(value)}
                >
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </GlassCard>
  );
}

/** Compact donut showing the share of solved problems by difficulty.
    Replaces the standalone DSA progress pie chart with a tighter visual
    that lives inside the same panel as the headline number. */
function ProblemSolvingDonut({ dsa }) {
  const platforms = Object.values(dsa || {});
  const easy = platforms.reduce((sum, p) => sum + (p.easy || 0), 0);
  const medium = platforms.reduce((sum, p) => sum + (p.medium || 0), 0);
  const hard = platforms.reduce((sum, p) => sum + (p.hard || 0), 0);
  const total = easy + medium + hard;

  if (total === 0) {
    return (
      <div
        className="grid h-16 w-16 shrink-0 place-items-center rounded-full border border-white/[0.08] bg-white/[0.02] font-mono text-[11px] text-neutral-500"
        aria-label="No DPR data yet"
      >
        N/A
      </div>
    );
  }

  // 60px viewBox -> 56px rendered via w-16. Stroke 12 leaves a 4px gap between
  // segments so they read as distinct slices even at small sizes.
  const VB = 60;
  const r = 22;
  const c = 2 * Math.PI * r;
  const slice = (n) => `${(n / total) * c} ${c}`;

  const segs = [
    { d: slice(easy), color: 'stroke-emerald-400' },
    { d: slice(medium), color: 'stroke-amber-400' },
    { d: slice(hard), color: 'stroke-rose-500' },
  ];

  return (
    <div
      className="relative h-16 w-16 shrink-0"
      role="img"
      aria-label={`Solved problems by difficulty: ${easy} easy, ${medium} medium, ${hard} hard`}
    >
      <svg viewBox={`0 0 ${VB} ${VB}`} className="h-full w-full -rotate-90">
        <circle
          cx={VB / 2}
          cy={VB / 2}
          r={r}
          className="stroke-white/[0.06]"
          strokeWidth="12"
          fill="transparent"
        />
        {segs.map((s, i) => (
          <circle
            key={i}
            cx={VB / 2}
            cy={VB / 2}
            r={r}
            className={s.color}
            strokeWidth="12"
            fill="transparent"
            strokeDasharray={s.d}
            strokeDashoffset={
              i > 0
                ? -segs.slice(0, i).reduce((sum, x) => sum + parseFloat(x.d), 0)
                : 0
            }
          />
        ))}
      </svg>
      <div className="pointer-events-none absolute inset-0 grid place-items-center">
        <span className="font-mono text-[11px] font-bold text-neutral-200 tabular-nums">
          {total}
        </span>
      </div>
    </div>
  );
}

/** Per-difficulty progress bars — the Easy/Medium/Hard breakdown that used
    to live in the standalone DSA progress chart. Each row shows the count
    solved for that difficulty and the percentage of the user's total. */
function ProblemDifficultyBars({ dsa }) {
  const platforms = Object.values(dsa || {});
  const easy = platforms.reduce((sum, p) => sum + (p.easy || 0), 0);
  const medium = platforms.reduce((sum, p) => sum + (p.medium || 0), 0);
  const hard = platforms.reduce((sum, p) => sum + (p.hard || 0), 0);
  const total = easy + medium + hard;

  if (total === 0) return null;

  const rows = [
    {
      label: 'Easy',
      count: easy,
      pct: Math.round((easy / total) * 100),
      color: 'bg-emerald-400',
      dot: 'bg-emerald-400',
    },
    {
      label: 'Medium',
      count: medium,
      pct: Math.round((medium / total) * 100),
      color: 'bg-amber-400',
      dot: 'bg-amber-400',
    },
    {
      label: 'Hard',
      count: hard,
      pct: Math.round((hard / total) * 100),
      color: 'bg-rose-500',
      dot: 'bg-rose-500',
    },
  ];

  return (
    <ul className="grid grid-cols-1 gap-2 border-t border-white/[0.06] pt-4">
      {rows.map((r) => (
        <li key={r.label} className="grid gap-1.5">
          <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
            <span className="flex items-center gap-1.5 text-neutral-300">
              <span className={`h-1.5 w-1.5 rounded-full ${r.dot}`} />
              {r.label}
            </span>
            <span className="text-neutral-500 tabular-nums">
              <span className="font-semibold text-neutral-200">{r.count}</span>
              <span className="mx-1 text-neutral-700">·</span>
              {r.pct}%
            </span>
          </div>
          <div
            className="h-1 overflow-hidden rounded-full bg-white/[0.06]"
            role="progressbar"
            aria-valuenow={r.pct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`${r.label} difficulty: ${r.count} solved (${r.pct}%)`}
          >
            <div
              className={`h-full rounded-full ${r.color} transition-[width] duration-700 ease-out motion-reduce:transition-none`}
              style={{ width: `${r.pct}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

/** KPI snapshot: one primary metric plus a responsive secondary cluster. */
function TufStatsHero() {
  const s = DEMO_PROFILE.quickStats;

  // Derived from the real activity map rather than hardcoded: a fixed
  // "+12 this week" renders identically for an inactive user, which is worse
  // than showing nothing.
  const solvedThisWeek = (() => {
    const activity = DEMO_PROFILE.activity?.leetcode;
    if (!activity) return 0;
    let total = 0;
    const today = new Date();
    for (let i = 0; i < 7; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      total += activity[d.toISOString().split('T')[0]] || 0;
    }
    return total;
  })();

  const solvedGoal = 1500;
  const solvedProgress = Math.min(
    100,
    Math.round((s.totalSolved / solvedGoal) * 100)
  );
  const currentStreakGoal = 30;
  const streakProgress = Math.min(
    100,
    Math.round((s.currentStreak / currentStreakGoal) * 100)
  );

  const secondaryStats = [
    {
      icon: Zap,
      label: 'Current streak',
      value: `${s.currentStreak}`,
      unit: 'days',
      detail: 'Keep it going',
      progress: streakProgress,
      tone: 'amber',
      accent: 'text-amber-300',
      bar: 'bg-amber-400',
      iconBox: 'border-amber-500/20 bg-amber-500/10',
    },
    {
      icon: Flag,
      label: 'Longest streak',
      value: `${s.longestStreak}`,
      unit: 'days',
      detail: 'Personal best',
      progress: 100,
      tone: 'sky',
      accent: 'text-sky-300',
      bar: 'bg-sky-400',
      iconBox: 'border-sky-500/20 bg-sky-500/10',
    },
    {
      icon: Trophy,
      label: 'Contests joined',
      value: s.totalContests.toLocaleString(),
      unit: 'events',
      detail: 'Rated competitions',
      progress: null,
      tone: 'violet',
      accent: 'text-violet-300',
      bar: 'bg-violet-400',
      iconBox: 'border-violet-500/20 bg-violet-500/10',
    },
  ];

  return (
    /* Unnamed @container. This section previously carried
       `@container/profile-main`, re-declaring a container of the same name the
       .profile-main column already defines in global.css — so the
       `@[…]/profile-main:` variants resolved against this section instead of
       the column, shadowing the intended one. An unnamed container scoped here
       is unambiguous and measures the same width. */
    <section
      id="profile-stats-snapshot"
      aria-labelledby="profile-stats-title"
      className="@container"
    >
      <div className="mb-3 flex items-center justify-between gap-3 px-1">
        <div>
          <p className="font-mono text-[11px] font-bold tracking-[0.18em] text-neutral-500 uppercase">
            Progress snapshot
          </p>
          <h2
            id="profile-stats-title"
            className="mt-1 text-sm font-semibold text-neutral-200"
          >
            Your activity at a glance
          </h2>
        </div>
        {s.currentStreak > 0 && (
          <span className="hidden shrink-0 rounded-full border border-emerald-500/20 bg-emerald-500/[0.08] px-2.5 py-1 font-mono text-[11px] font-semibold whitespace-nowrap text-emerald-300 @[30rem]:inline-flex @[48rem]:px-3 @[48rem]:py-1.5">
            <span className="mr-1.5 h-1.5 w-1.5 self-center rounded-full bg-emerald-400" />
            Active learner
          </span>
        )}
      </div>

      <div className="grid gap-3 @[42rem]:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        {/* Primary metric — now merges the DSA breakdown (formerly the standalone
            DSA Progress pie chart) into the same card. The donut shows the
            Easy/Medium/Hard share of the user's solved problems, the head
            number still anchors the layout, and per-difficulty progress bars
            follow. This keeps the data hierarchy in one place and removes
            the redundant card below. */}
        <div className="group relative overflow-hidden rounded-2xl border border-[#B6F36B]/20 bg-gradient-to-br from-[#B6F36B]/[0.09] via-[#0c0d11] to-[#0c0d11] p-5 @[30rem]:p-6">
          <div className="pointer-events-none absolute -top-20 -right-20 h-48 w-48 rounded-full bg-[#B6F36B]/[0.09] blur-3xl transition-opacity duration-500 group-hover:bg-[#B6F36B]/[0.14]" />
          <div className="relative flex h-full flex-col gap-5">
            <header className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#B6F36B]/25 bg-[#B6F36B]/10 text-[#B6F36B]">
                  <Code2 size={17} />
                </span>
                <div>
                  <p className="font-mono text-[11px] font-bold tracking-[0.16em] text-neutral-500 uppercase">
                    Problem solving
                  </p>
                  <p className="mt-0.5 text-xs text-neutral-400">
                    Across tracked platforms
                  </p>
                </div>
              </div>
              {solvedThisWeek > 0 && (
                <span className="shrink-0 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2 py-1 font-mono text-[11px] font-bold whitespace-nowrap text-emerald-300">
                  +{solvedThisWeek} this week
                </span>
              )}
            </header>

            {/* Headline + donut. Headline carries the goal direction; donut
                gives the same proportion view the standalone chart did, in a
                fraction of the visual real estate. */}
            <div className="flex items-center gap-4">
              <div className="min-w-0 flex-1">
                <div className="flex items-end gap-2">
                  <span className="text-4xl font-black tracking-tight text-white tabular-nums @[30rem]:text-5xl">
                    {s.totalSolved.toLocaleString()}
                  </span>
                  <span className="mb-1.5 font-mono text-xs font-semibold text-neutral-500">
                    solved
                  </span>
                </div>
                <p className="mt-1 font-mono text-[11px] text-neutral-500">
                  Across {Object.keys(DEMO_PROFILE.dsa).length} platform
                  {Object.keys(DEMO_PROFILE.dsa).length === 1 ? '' : 's'}
                </p>
              </div>
              <ProblemSolvingDonut dsa={DEMO_PROFILE.dsa} />
            </div>

            {/* Per-difficulty progress — the row-by-row breakdown the
                standalone card used to do, but condensed and placed inside
                the same context as the headline. */}
            <ProblemDifficultyBars dsa={DEMO_PROFILE.dsa} />

            <div className="border-t border-white/[0.06] pt-4">
              <div className="mb-2 flex items-center justify-between gap-3 font-mono text-[11px]">
                <span className="text-neutral-500">
                  Progress to {solvedGoal.toLocaleString()}
                </span>
                <span className="font-bold text-[#B6F36B]">
                  {solvedProgress}%
                </span>
              </div>
              <div
                className="h-2 overflow-hidden rounded-full border border-white/[0.06] bg-white/[0.06]"
                role="progressbar"
                aria-valuenow={solvedProgress}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`${s.totalSolved.toLocaleString()} of ${solvedGoal.toLocaleString()} problems solved`}
              >
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#B6F36B] to-emerald-400 shadow-[0_0_12px_rgba(182,243,107,0.35)] transition-[width] duration-700 ease-out motion-reduce:transition-none"
                  style={{ width: `${solvedProgress}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Secondary metrics */}
        {/* 3-up only once each card clears ~11rem; at 24rem they were ~120px
            wide, which collided the value, unit and percentage. Above 42rem the
            cluster sits beside the primary card, so it returns to a stack. */}
        <dl className="grid grid-cols-1 gap-3 @[34rem]:grid-cols-3 @[42rem]:grid-cols-1">
          {secondaryStats.map(
            ({
              icon: Icon,
              label,
              value,
              unit,
              detail,
              progress,
              accent,
              bar,
              iconBox,
            }) => (
              <div
                key={label}
                className="group relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0c0d11] p-4 transition-colors hover:border-white/[0.14] hover:bg-white/[0.02] @[24rem]:p-4 @[48rem]:p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <dt className="min-w-0 truncate font-mono text-[11px] font-bold tracking-[0.12em] text-neutral-500 uppercase">
                    {label}
                  </dt>
                  <span
                    className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border ${iconBox} ${accent}`}
                  >
                    <Icon size={13} />
                  </span>
                </div>
                <dd className="mt-3 flex items-baseline gap-1.5">
                  <span
                    className={`text-2xl font-black tabular-nums ${accent}`}
                  >
                    {value}
                  </span>
                  <span className="font-mono text-[11px] font-medium text-neutral-600">
                    {unit}
                  </span>
                </dd>
                <div className="mt-2 flex items-center justify-between gap-2">
                  <span className="truncate text-[11px] text-neutral-500">
                    {detail}
                  </span>
                  {progress !== null && (
                    <span className="font-mono text-[11px] text-neutral-600">
                      {progress}%
                    </span>
                  )}
                </div>
                {progress !== null && (
                  <div
                    className="mt-2 h-1 overflow-hidden rounded-full bg-white/[0.06]"
                    role="progressbar"
                    aria-valuenow={progress}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`${label}: ${progress}%`}
                  >
                    <div
                      className={`h-full rounded-full transition-[width] duration-700 ease-out motion-reduce:transition-none ${bar}`}
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                )}
              </div>
            )
          )}
        </dl>
      </div>
    </section>
  );
}

/** Skills — grouped expertise with proficiency indicator. */
function TufSkillsCard() {
  const skills = DEMO_PROFILE.skills || [];
  if (skills.length === 0) return null;

  const groupedSkills = groupSkills(skills);
  const visibleGroups = groupedSkills.slice(0, 4);
  const hiddenCount = groupedSkills.length - visibleGroups.length;

  return (
    <GlassCard
      padding=""
      className="relative overflow-hidden border-white/[0.08] bg-[#0c0d11] p-5 text-left sm:p-6"
      id="tuf-skills"
    >
      <div className="pointer-events-none absolute -top-16 -right-16 h-40 w-40 rounded-full bg-emerald-500/[0.06] blur-3xl" />
      <div className="relative">
        <WidgetHeader
          icon={Award}
          title="Expertise"
          right={
            <div className="flex items-center gap-1.5">
              <span className="font-mono text-[11px] tracking-wide text-neutral-600">
                SKILLS
              </span>
              <span className="rounded-md border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 font-mono text-[11px] font-bold text-emerald-400">
                {skills.length}
              </span>
            </div>
          }
        />

        <div className="space-y-4">
          {visibleGroups.map((group) => (
            <div
              key={group.label}
              className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3.5 transition-colors hover:border-white/[0.14] hover:bg-white/[0.04]"
            >
              <div className="mb-2.5 flex items-center justify-between">
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className={cn(
                      'h-1.5 w-1.5 shrink-0 rounded-full',
                      group.dot
                    )}
                  />
                  <span className="truncate font-mono text-[11px] font-bold tracking-[0.14em] text-neutral-500 uppercase">
                    {group.label}
                  </span>
                </div>
                <span className="font-mono text-[11px] font-semibold text-neutral-500 tabular-nums">
                  {group.items.length}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {group.items.map((skill) => (
                  <span
                    key={skill}
                    className={cn(
                      'inline-flex items-center rounded-md border px-2 py-1 font-mono text-[11px] font-semibold transition',
                      group.chip
                    )}
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          ))}

          {hiddenCount > 0 && (
            <button
              type="button"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-white/[0.08] py-2 font-mono text-[11px] font-semibold text-neutral-500 transition hover:border-[#B6F36B]/30 hover:text-[#B6F36B] focus-visible:ring-1 focus-visible:ring-[#B6F36B]/60 focus-visible:outline-none"
            >
              Show {hiddenCount} more categor{hiddenCount === 1 ? 'y' : 'ies'}
            </button>
          )}
        </div>
      </div>
    </GlassCard>
  );
}

/** Group raw skill strings into recognizable categories. */
function groupSkills(skills) {
  const buckets = new Map();
  skills.forEach((skill) => {
    const slug = skill.toLowerCase();
    const category = SKILL_KEYWORDS.find((entry) =>
      entry.match.some((token) => slug === token || slug.includes(token))
    );
    const key = category?.label || 'Other';
    if (!buckets.has(key)) buckets.set(key, []);
    buckets.get(key).push(skill);
  });
  return Array.from(buckets.entries()).map(([label, items]) => {
    const theme = ACCENT_BY_LABEL[label] || ACCENT_BY_LABEL.Other;
    return { label, items, ...theme };
  });
}

const SKILL_KEYWORDS = [
  {
    label: 'Languages',
    match: [
      'c',
      'c++',
      'java',
      'python',
      'javascript',
      'typescript',
      'go',
      'rust',
    ],
  },
  {
    label: 'Frameworks',
    match: ['react', 'next', 'node', 'express', 'vite', 'graphql'],
  },
  {
    label: 'Databases',
    match: ['postgres', 'mongodb', 'redis', 'mysql', 'sql'],
  },
  {
    label: 'DevOps',
    match: ['docker', 'kubernetes', 'aws', 'gcp', 'azure', 'ci/cd'],
  },
  { label: 'Tools', match: ['git', 'linux', 'bash', 'shell'] },
];

const ACCENT_BY_LABEL = {
  Languages: {
    dot: 'bg-[#B6F36B]',
    chip: 'border-[#B6F36B]/20 bg-[#B6F36B]/[0.07] text-[#c8f78a] hover:bg-[#B6F36B]/15',
  },
  Frameworks: {
    dot: 'bg-sky-400',
    chip: 'border-sky-500/20 bg-sky-500/[0.07] text-sky-300 hover:bg-sky-500/15',
  },
  Databases: {
    dot: 'bg-violet-400',
    chip: 'border-violet-500/20 bg-violet-500/[0.07] text-violet-300 hover:bg-violet-500/15',
  },
  DevOps: {
    dot: 'bg-amber-400',
    chip: 'border-amber-500/20 bg-amber-500/[0.07] text-amber-300 hover:bg-amber-500/15',
  },
  Tools: {
    dot: 'bg-emerald-400',
    chip: 'border-emerald-500/20 bg-emerald-500/[0.07] text-emerald-300 hover:bg-emerald-500/15',
  },
  Other: {
    dot: 'bg-neutral-500',
    chip: 'border-white/[0.08] bg-white/[0.04] text-neutral-300 hover:bg-white/[0.08]',
  },
};

/** Reusable flat card surface for the TUF look. */
function TufCard({ children, className = '', id }) {
  return (
    <section
      id={id}
      className={`overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0c0d11] p-5 sm:p-7 ${className}`}
    >
      {children}
    </section>
  );
}

/** Section heading row matching TUF's bold uppercase title + thin divider. */
/**
 * Page-level section heading. Delegates to the shared `WidgetHeader` so the
 * type scale and accent stay in one place; only the semantic level differs
 * (`h2` here, since these head page sections rather than cards).
 */
function TufSectionHeading({ icon: Icon, title, right }) {
  return <WidgetHeader as="h2" icon={Icon} title={title} right={right} />;
}

/** Subtle divider that visually groups sidebar cards into themed sections. */
function SidebarSectionLabel({ children }) {
  return (
    <div className="flex items-center gap-2 px-1 pt-2 pb-1">
      <span className="h-1 w-1 rounded-full bg-neutral-700" />
      <span className="font-mono text-[11px] font-bold tracking-[0.18em] text-neutral-600 uppercase">
        {children}
      </span>
      <span className="h-px flex-1 bg-gradient-to-r from-white/[0.06] to-transparent" />
    </div>
  );
}

export default function TufProfileShell({ user }) {
  const [heatmapPlatform, setHeatmapPlatform] = useState('leetcode');
  const p = DEMO_PROFILE;

  return (
    <PageShell className="max-w-none text-gray-300 sm:px-5 lg:px-6 xl:px-6 2xl:px-8">
      <div className="profile-dashboard has-sidebar">
        {/* Sidebar — sticky on desktop. Ordered identity → about → academic so
            the static "who is this" context reads first. */}
        <div className="profile-sidebar space-y-4">
          <TufIdentityHeader user={user} />

          <SidebarSectionLabel>About</SidebarSectionLabel>
          <CareerObjectiveSidebarWidget careerObjective={p.careerObjective} />
          <TufSkillsCard />
          <HobbiesAndInterestsWidget
            hobbies={p.hobbies}
            areasOfInterest={p.areasOfInterest}
          />

          <SidebarSectionLabel>Network</SidebarSectionLabel>
          <EducationalQualificationsWidget education={p.education} />
          <ReferencesSidebarWidget references={p.references} />
        </div>

        {/* Main content column */}
        <div className="profile-main space-y-6 sm:space-y-8">
          {/* Quick stats row */}
          <TufStatsHero />

          {/* DSA Progress — the standalone pie chart and per-platform breakdown
              have been merged into TufStatsHero above. The card is kept as a
              thin platform picker for any future detailed view, but its
              visual is now redundant with the stat hero. Hidden by default. */}
          {/* <TufCard id="tuf-dsa">
            <TufSectionHeading icon={Code2} title="DSA Progress" />
            <DSAProgressCard
              dsa={p.dsa}
              handles={p.competitiveHandles}
              activePlatform={dsaPlatform}
              setActivePlatform={setDsaPlatform}
            />
          </TufCard> */}

          {/* Activity Heatmap */}
          <TufCard id="tuf-heatmap">
            <SubmissionHeatmap
              activity={p.activity}
              username={p.username}
              handles={p.competitiveHandles}
              activePlatform={heatmapPlatform}
              setActivePlatform={setHeatmapPlatform}
            />
          </TufCard>

          {/* Contests — sits above Subject Mastery so competition history
              reads before the per-topic analytical breakdown. */}
          <TufCard id="tuf-contests">
            <TufSectionHeading icon={Trophy} title="Contest Credentials" />
            <ContestCredentialsWidget contests={p.contests} />
          </TufCard>

          {/* Topic Statistics */}
          <TufCard id="tuf-topics">
            <TufSectionHeading icon={Activity} title="Topic Statistics" />
            <TopicStatisticsWidget topics={p.topicStats} />
          </TufCard>

          {/* Achievements */}
          <TufCard id="tuf-achievements">
            <TufSectionHeading icon={Trophy} title="Achievements" />
            <AchievementsWidget achievements={p.achievements} />
          </TufCard>

          {/* Subjects — sits after the competitive-programming blocks
              (heatmap → contests → topics → achievements) so the coursework
              view reads as a separate concern rather than interrupting them. */}
          <TufCard id="tuf-subjects">
            <TufSectionHeading icon={GraduationCap} title="Subject Mastery" />
            <SubjectMasteryWidget subjectProgress={p.subjectProgress} />
          </TufCard>

          {/* Projects */}
          <TufCard id="tuf-projects">
            <TufSectionHeading icon={Code2} title="Projects" />
            <ProjectsWidget projects={p.projects} />
          </TufCard>

          {/* Research & Publications (combined widget) */}
          <TufCard id="tuf-research">
            <ResearchAndPublicationsWidget
              research={p.researchExperience}
              publications={p.publications}
            />
          </TufCard>

          {/* Work Experience */}
          <TufCard id="tuf-work">
            <TufSectionHeading
              icon={Briefcase}
              title="Professional Experience"
            />
            <WorkExperienceWidget items={p.workExperience} />
          </TufCard>

          {/* Offline Contest Participation */}
          <TufCard id="tuf-offline">
            <TufSectionHeading icon={Trophy} title="Offline Participation" />
            <OfflineParticipationWidget items={p.offlineParticipation} />
          </TufCard>

          {/* Credentials & Community */}
          <TufCard id="tuf-credentials">
            <CredentialsAndCommunityWidget
              certificates={p.certificates}
              participation={p.participation}
            />
          </TufCard>

          {/* Extracurricular */}
          <TufCard id="tuf-extracurricular">
            <TufSectionHeading
              icon={Sparkles}
              title="Co-Curricular Activities"
            />
            <ExtracurricularAndHobbiesWidget
              extracurriculars={p.extracurriculars}
            />
          </TufCard>
        </div>
      </div>
    </PageShell>
  );
}
