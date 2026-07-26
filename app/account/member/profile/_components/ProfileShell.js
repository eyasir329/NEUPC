/**
 * @file App-level shell for the redesigned member profile — identity
 *   header, competitive-programming platform strip, and the sticky
 *   two-column (sidebar + main) dashboard layout with auto-collapsing
 *   sidebar. Ported structurally from the developer-profile reference
 *   project's App.tsx, re-themed to NEUPC's existing dark/#B6F36B palette
 *   (GlassCard, mono-uppercase labels) instead of the reference's own
 *   purple/cyan neon theme.
 *
 * Renders demo data only — see demoProfileData.js.
 *
 * @module ProfileShell
 */

'use client';

import { useState } from 'react';
import {
  Activity,
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Code2,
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
  Zap,
} from 'lucide-react';
import {
  GlassCard,
  Avatar,
  PageShell,
  StatCard,
  StatGrid,
} from '@/app/account/_components/ui';
import { DEMO_PROFILE } from './demoProfileData';

const COMPETITIVE_HANDLES_LIST = [
  { id: '1', name: 'Codeforces', key: 'codeforces', color: 'from-red-500 to-orange-550', url: (h) => `https://codeforces.com/profile/${h}` },
  { id: '2', name: 'AtCoder', key: 'atcoder', color: 'from-[#333333] to-[#1e1e1e]', url: (h) => `https://atcoder.jp/users/${h}` },
  { id: '3', name: 'LeetCode', key: 'leetcode', color: 'from-amber-500 to-orange-600', url: (h) => `https://leetcode.com/${h}` },
  { id: '4', name: 'CodeChef', key: 'codechef', color: 'from-amber-750 to-amber-900', url: (h) => `https://www.codechef.com/users/${h}` },
  { id: '5', name: 'HackerRank', key: 'hackerrank', color: 'from-emerald-500 to-green-600', url: (h) => `https://www.hackerrank.com/${h}` },
  { id: '6', name: 'SPOJ', key: 'spoj', color: 'from-blue-600 to-indigo-750', url: (h) => `https://www.spoj.com/users/${h}` },
  { id: '7', name: 'CSES', key: 'cses', color: 'from-purple-600 to-teal-700', url: (h) => `https://cses.fi/user/${h}` },
  { id: '8', name: 'VJudge', key: 'vjudge', color: 'from-[#2e263a] to-[#1e1c22]', url: (h) => `https://vjudge.net/user/${h}` },
  { id: '9', name: 'Google Kickstart', key: 'kickstart', color: 'from-blue-500 to-red-500', url: () => `https://codingcompetitions.withgoogle.com/kickstart` },
  { id: '10', name: 'TopCoder', key: 'topcoder', color: 'from-blue-450 to-teal-500', url: (h) => `https://www.topcoder.com/members/${h}` },
  { id: '11', name: 'HackerEarth', key: 'hackerearth', color: 'from-[#1e234a] to-blue-900', url: (h) => `https://www.hackerearth.com/@${h}` },
  { id: '12', name: 'GeeksforGeeks', key: 'geeksforgeeks', color: 'from-green-600 to-emerald-800', url: (h) => `https://auth.geeksforgeeks.org/user/${h}` },
  { id: '13', name: 'UVa', key: 'uva', color: 'from-rose-600 to-rose-800', url: () => `https://uva.onlinejudge.org` },
];

const PLATFORM_ACCENTS = {
  leetcode: { rank: 'text-amber-300', glow: 'rgba(245, 158, 11, 0.18)' },
  codeforces: { rank: 'text-rose-300', glow: 'rgba(244, 63, 94, 0.18)' },
  codechef: { rank: 'text-amber-400', glow: 'rgba(217, 119, 6, 0.18)' },
  atcoder: { rank: 'text-emerald-300', glow: 'rgba(16, 185, 129, 0.18)' },
};

/** CP-platform rating strip — the reference's "cp-ratings-strip". */
function PlatformRatingStrip({ profiles }) {
  return (
    <div className="fluid-grid fluid-grid-sm">
      {profiles.map((prof) => {
        const accent = PLATFORM_ACCENTS[prof.platform.toLowerCase()] || {
          rank: 'text-neutral-300',
          glow: 'rgba(255, 255, 255, 0.05)',
        };
        return (
          <a
            key={prof.id}
            href={prof.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group @container relative flex items-center justify-between overflow-hidden rounded-2xl border border-white/[0.06] bg-gradient-to-br from-white/[0.04] via-white/[0.02] to-white/[0.01] p-4 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#B6F36B]/40 sm:p-5"
            style={{
              boxShadow: `0 14px 40px -18px rgba(0, 0, 0, 0.75), 0 0 50px -12px ${accent.glow}`,
            }}
          >
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />
            <div className="pointer-events-none absolute top-0 right-0 h-20 w-20 rounded-full bg-gradient-to-bl from-[#B6F36B]/10 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

            <div className="relative min-w-0 flex-1 space-y-2.5 text-left">
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold tracking-[0.18em] text-neutral-400 uppercase">
                <span className="h-1.5 w-1.5 rounded-full bg-[#B6F36B]/80" />
                {prof.platform}
              </span>
              <div className="flex min-w-0 items-start gap-1.5 text-lg leading-snug font-bold text-white transition-colors group-hover:text-[#B6F36B]">
                <span className="wrap-break-word">{prof.handle}</span>
                <ExternalLink
                  size={13}
                  className="mt-1.5 shrink-0 text-neutral-500 opacity-60 transition group-hover:translate-x-0.5 group-hover:text-[#B6F36B]"
                />
              </div>
              <div className="flex flex-col gap-1.5 pt-0.5">
                {prof.rating && (
                  <div className={`font-mono text-sm tracking-wide ${accent.rank}`}>
                    {prof.rating}
                  </div>
                )}
                {prof.solved !== undefined && (
                  <div className="flex items-center gap-1.5 font-mono text-xs text-neutral-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.6)]" />
                    <span>
                      Solved:{' '}
                      <strong className="font-bold text-neutral-100">
                        {prof.solved}
                      </strong>
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="relative ml-2 hidden shrink-0 text-4xl font-black text-white/[0.08] transition-all duration-300 group-hover:scale-105 group-hover:text-white/[0.18] select-none @[15rem]:block">
              {prof.platform.substring(0, 2).toUpperCase()}
            </div>
          </a>
        );
      })}
    </div>
  );
}

function ProfileQuickStats({ stats }) {
  return (
    <StatGrid cols={4} className="grid-cols-2 lg:grid-cols-4">
      <StatCard
        icon={Code2}
        accent="lime"
        label="Total Problems Solved"
        value={stats.totalSolved.toLocaleString()}
        sublabel="across all tracked platforms"
      />
      <StatCard
        icon={Zap}
        accent="amber"
        label="Current Streak"
        value={`${stats.currentStreak} days`}
        sublabel="consecutive active days"
      />
      <StatCard
        icon={Flag}
        accent="sky"
        label="Longest Streak"
        value={`${stats.longestStreak} days`}
        sublabel="personal best"
      />
      <StatCard
        icon={Award}
        accent="violet"
        label="Contests Joined"
        value={stats.totalContests.toLocaleString()}
        sublabel="across rated competitions"
      />
    </StatGrid>
  );
}

export default function ProfileShell({ user, slots }) {
  const [showAllHandles, setShowAllHandles] = useState(false);

  const p = DEMO_PROFILE;
  const name = user?.full_name || p.name;

  const countLinkedHandles = () => {
    let count = 0;
    if (p.socials.github) count++;
    if (p.socials.linkedin) count++;
    if (p.socials.facebook) count++;
    if (p.socials.twitter) count++;
    Object.values(p.competitiveHandles || {}).forEach((v) => {
      if (v && v.trim() !== '') count++;
    });
    return count;
  };
  const linkedCount = countLinkedHandles();

  const handlesList = COMPETITIVE_HANDLES_LIST.map((item) => {
    const handle = p.competitiveHandles?.[item.key] || '';
    return { ...item, handle, url: item.url(handle) };
  });

  const hasLhsContent =
    Object.values(p.socials || {}).some((v) => typeof v === 'string' && v.trim() !== '') ||
    Object.values(p.competitiveHandles || {}).some((v) => typeof v === 'string' && v.trim() !== '') ||
    (p.skills && p.skills.length > 0) ||
    (p.areasOfInterest && p.areasOfInterest.length > 0) ||
    (p.hobbies && p.hobbies.length > 0) ||
    (p.references && p.references.length > 0) ||
    (p.careerObjective && p.careerObjective.trim() !== '') ||
    (p.education && p.education.length > 0);

  return (
    <PageShell className="text-gray-300">
      {/* Identity header — modernized glass surface with cleaner hierarchy */}
      <GlassCard className="relative overflow-hidden p-5 sm:p-7 lg:p-10 xl:p-12">
        <div className="absolute top-0 right-0 left-0 h-[2px] bg-gradient-to-r from-violet-500 via-purple-500 to-sky-500 opacity-90" />
        <div className="pointer-events-none absolute -top-40 -right-40 h-[420px] w-[420px] rounded-full bg-[#B6F36B]/12 blur-[130px]" />
        <div className="pointer-events-none absolute top-1/4 left-1/3 h-[360px] w-[360px] rounded-full bg-sky-500/8 blur-[120px]" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/[0.04] via-transparent to-transparent" />

        <div className="relative flex flex-col justify-between gap-8 xl:flex-row xl:items-start">
          <div className="flex w-full flex-col items-center gap-6 sm:flex-row sm:items-start sm:gap-8">
            <div className="group relative shrink-0 select-none">
              <div className="absolute -inset-1.5 rounded-full bg-gradient-to-tr from-[#B6F36B] via-sky-400 to-violet-500 opacity-40 blur-lg transition duration-500 group-hover:opacity-70" />
              <div className="absolute inset-0 rounded-full bg-gradient-to-br from-[#B6F36B]/30 to-violet-500/30 blur-md" />
              <Avatar
                user={user}
                size="xl"
                src={
                  user?.avatar_url?.startsWith('/api/image/')
                    ? user.avatar_url
                    : null
                }
                name={name}
              />
              <span className="absolute right-2 bottom-2 flex h-5 w-5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-5 w-5 rounded-full border-[3px] border-[#0c0a12] bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.6)]" />
              </span>
            </div>

            <div className="flex w-full min-w-0 flex-1 flex-col space-y-5 text-center sm:text-left">
              <div className="flex flex-col items-center sm:items-start">
                <div className="flex w-full flex-col items-center gap-3 sm:flex-row sm:justify-start">
                  <h1 className="mb-1 bg-gradient-to-br from-white via-neutral-100 to-neutral-400 bg-clip-text text-3xl font-extrabold tracking-tight text-transparent sm:text-4xl lg:text-5xl">
                    {name}
                  </h1>
                  <span className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[#B6F36B]/30 bg-[#B6F36B]/10 px-3 py-1 font-mono text-[11px] font-extrabold tracking-widest text-[#B6F36B] uppercase shadow-[0_0_18px_rgba(182,243,107,0.18)]">
                    <span className="relative flex h-2 w-2">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#B6F36B] opacity-75" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-[#B6F36B]" />
                    </span>
                    NEUPC Team
                  </span>
                </div>

                <div className="mt-3 flex w-full flex-wrap items-center justify-center gap-2.5 text-sm text-neutral-400 sm:justify-start">
                  <span className="flex items-center gap-2 rounded-xl border border-white/[0.06] bg-white/[0.04] px-3 py-1.5 backdrop-blur-sm transition hover:border-[#B6F36B]/30 hover:text-[#B6F36B]">
                    <Mail size={14} className="text-[#B6F36B]" />
                    {user?.email || p.email}
                  </span>
                  {(user?.phone || p.phone) && (
                    <span className="flex items-center gap-2 rounded-xl border border-white/[0.06] bg-white/[0.04] px-3 py-1.5 backdrop-blur-sm">
                      <Phone size={14} className="text-[#B6F36B]" />
                      <span>{user?.phone || p.phone}</span>
                    </span>
                  )}
                  {p.location && (
                    <span className="flex items-center gap-2 rounded-xl border border-white/[0.06] bg-white/[0.04] px-3 py-1.5 backdrop-blur-sm">
                      <MapPin size={14} className="text-sky-400" />
                      <span>{p.location}</span>
                    </span>
                  )}
                </div>
              </div>

              <div className="fluid-grid fluid-grid-sm w-full">
                <div className="group relative flex flex-col justify-center overflow-hidden rounded-2xl border border-white/[0.06] bg-gradient-to-br from-white/[0.04] to-white/[0.01] p-4 transition-colors hover:border-[#B6F36B]/20 sm:p-5">
                  <div className="pointer-events-none absolute -top-12 -right-12 h-32 w-32 rounded-full bg-[#B6F36B]/8 blur-2xl transition-opacity duration-500 group-hover:opacity-100" />
                  <div className="relative mb-3 flex items-center justify-center gap-2 font-mono text-xs font-bold tracking-wider text-neutral-400 uppercase sm:justify-start">
                    <GraduationCap size={14} className="text-[#B6F36B]" />
                    Academic Profile
                  </div>
                  <div className="relative text-sm leading-relaxed font-medium text-neutral-200">
                    {p.degree || p.department}
                    <span className="mt-1 block text-neutral-400">
                      {p.university}
                    </span>
                  </div>
                  <div className="relative mt-4 flex flex-wrap justify-center gap-2 sm:justify-start">
                    <span className="rounded-lg border border-white/[0.06] bg-white/[0.04] px-2.5 py-1 font-mono text-xs font-semibold text-neutral-300">
                      ID: {p.studentId}
                    </span>
                    <span className="rounded-lg border border-[#B6F36B]/30 bg-[#B6F36B]/15 px-2.5 py-1 font-mono text-xs font-bold text-[#B6F36B] shadow-inner">
                      CGPA: {p.cgpa}
                    </span>
                    <span className="rounded-lg border border-white/[0.06] bg-white/[0.04] px-2.5 py-1 font-mono text-xs text-neutral-400">
                      {p.semester} Semester · {p.session}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col justify-start rounded-2xl border border-white/[0.06] bg-gradient-to-br from-white/[0.04] to-white/[0.01] p-4 sm:p-5">
                  <div className="mb-3 flex items-center justify-center gap-2 font-mono text-xs font-bold tracking-wider text-neutral-400 uppercase sm:justify-between">
                    <span className="flex items-center gap-2">
                      <Sparkles size={13} className="text-[#B6F36B]" />
                      Connect
                    </span>
                    <span className="hidden rounded-md border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-bold text-emerald-300 sm:inline-block">
                      Verified Member
                    </span>
                  </div>

                  <div className="flex flex-wrap justify-center gap-2 sm:justify-start">
                    {p.socials.github && (
                      <a
                        href={p.socials.github}
                        target="_blank"
                        rel="noreferrer"
                        className="group/social flex min-h-11 cursor-pointer items-center gap-1.5 rounded-xl border border-white/[0.04] bg-white/[0.03] px-3 py-2 text-neutral-300 transition-all hover:border-white/10 hover:bg-white/[0.08] hover:text-white"
                      >
                        <Github size={13} className="transition group-hover/social:text-white" />
                        <span className="font-mono text-[11px] font-bold tracking-wider">
                          {p.socials.github.replace('https://github.com/', '')}
                        </span>
                      </a>
                    )}
                    {p.socials.linkedin && (
                      <a
                        href={p.socials.linkedin}
                        target="_blank"
                        rel="noreferrer"
                        className="flex min-h-11 cursor-pointer items-center gap-1.5 rounded-xl border border-white/[0.04] bg-white/[0.03] px-3 py-2 text-neutral-300 transition-all hover:border-[#0077b5]/30 hover:bg-[#0077b5]/20 hover:text-[#0077b5]"
                      >
                        <Linkedin size={13} />
                        <span className="font-mono text-[11px] font-bold tracking-wider">
                          {p.socials.linkedin
                            .replace('https://linkedin.com/in/', '')
                            .replace(/\/$/, '')}
                        </span>
                      </a>
                    )}
                    {p.socials.facebook && (
                      <a
                        href={`https://facebook.com/${p.socials.facebook}`}
                        target="_blank"
                        rel="noreferrer"
                        className="flex min-h-11 cursor-pointer items-center gap-1.5 rounded-xl border border-white/[0.04] bg-white/[0.03] px-3 py-2 text-neutral-300 transition-all hover:border-blue-500/30 hover:bg-blue-600/20 hover:text-blue-400"
                      >
                        <Facebook size={13} />
                        <span className="font-mono text-[11px] font-bold tracking-wider">
                          {p.socials.facebook}
                        </span>
                      </a>
                    )}
                    {p.socials.twitter && (
                      <a
                        href={`https://x.com/${p.socials.twitter}`}
                        target="_blank"
                        rel="noreferrer"
                        className="flex min-h-11 cursor-pointer items-center gap-1.5 rounded-xl border border-white/[0.04] bg-white/[0.03] px-3 py-2 text-neutral-300 transition-all hover:border-sky-500/30 hover:bg-sky-500/20 hover:text-sky-400"
                      >
                        <Twitter size={13} />
                        <span className="font-mono text-[11px] font-bold tracking-wider">
                          {p.socials.twitter}
                        </span>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </GlassCard>

      {/* CP platform rating strip */}
      <PlatformRatingStrip profiles={p.codingProfiles || []} />

      {/* Quick stats dashboard row */}
      <ProfileQuickStats stats={p.quickStats} />

      {/* Dashboard controls bar */}
      <GlassCard className="flex flex-col items-center justify-between gap-3 p-4 sm:flex-row sm:p-5">
        <div className="flex items-center gap-2.5">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#B6F36B] opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[#B6F36B]" />
          </span>
          <div className="font-mono text-xs font-extrabold tracking-widest text-[#B6F36B] uppercase">
            Academic & CP Analytics Dashboard
          </div>
        </div>

        {!hasLhsContent && (
          <div className="inline-flex items-center gap-1.5 rounded-xl border border-[#B6F36B]/20 bg-[#B6F36B]/10 px-3 py-1.5 font-mono text-[10px] font-bold tracking-wide text-[#B6F36B] uppercase select-none">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#B6F36B]" />
            <span>Full Width Extended Layout</span>
          </div>
        )}
      </GlassCard>

      {/* Two-column dashboard layout */}
      <div
        className={`profile-dashboard ${hasLhsContent ? 'has-sidebar' : ''}`}
      >
        {hasLhsContent && (
          <div className="profile-sidebar space-y-5">
            <GlassCard
              padding=""
              className="space-y-5 p-5 sm:p-6"
            >
              <div className="flex items-center justify-between gap-3 border-b border-white/[0.06] pb-3">
                <h3 className="flex items-center gap-2 font-mono text-sm font-black tracking-widest text-[#B6F36B] uppercase">
                  <Code2 size={14} className="text-[#B6F36B]" />
                  Competitive Handles
                </h3>
                <span className="shrink-0 rounded-full border border-[#B6F36B]/20 bg-[#B6F36B]/10 px-2.5 py-1 font-mono text-[11px] font-bold text-[#B6F36B]">
                  {linkedCount}/17 active
                </span>
              </div>

              <div className="grid grid-cols-1 gap-2">
                {handlesList.slice(0, showAllHandles ? 13 : 6).map((item) => {
                  const isLinked = item.handle && item.handle.trim() !== '';
                  const matchingProfile = (p.codingProfiles || []).find(
                    (cp) => cp.platform.toLowerCase() === item.name.toLowerCase()
                  );
                  const solvedCount = matchingProfile?.solved;

                  return (
                    <a
                      key={item.id}
                      href={isLinked ? item.url : '#'}
                      target={isLinked ? '_blank' : '_self'}
                      rel="noreferrer"
                      className={`duration-250 group flex items-center justify-between rounded-xl border bg-white/[0.015] p-3 transition-all ${
                        isLinked
                          ? 'border-white/[0.04] hover:border-[#B6F36B]/30 hover:bg-white/[0.04] hover:shadow-[0_4px_18px_-8px_rgba(182,243,107,0.4)]'
                          : 'pointer-events-none border-dashed border-white/[0.02] opacity-30'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br p-1 font-mono text-[11px] font-bold text-white shadow-sm ${item.color}`}
                        >
                          {item.name.substring(0, 2).toUpperCase()}
                        </div>
                        <div className="flex min-w-0 flex-col text-left">
                          <span className="font-mono text-[10px] font-bold tracking-wider text-neutral-400 uppercase">
                            {item.name}
                          </span>
                          <span className="font-mono text-sm font-bold wrap-break-word text-neutral-100 transition-colors group-hover:text-[#B6F36B]">
                            {isLinked ? item.handle : 'Not linked'}
                          </span>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        {isLinked && solvedCount !== undefined && (
                          <span className="rounded-md border border-[#B6F36B]/20 bg-[#B6F36B]/10 px-2 py-0.5 font-mono text-[11px] font-extrabold text-[#B6F36B] select-none">
                            {solvedCount} solved
                          </span>
                        )}
                        {isLinked && (
                          <CheckCircle2
                            size={12}
                            className="text-[#B6F36B] transition-transform group-hover:scale-110"
                          />
                        )}
                      </div>
                    </a>
                  );
                })}
              </div>

              <button
                onClick={() => setShowAllHandles((prev) => !prev)}
                className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-white/[0.06] py-2.5 font-mono text-xs font-bold tracking-wider text-neutral-300 uppercase transition-all hover:bg-white/[0.04] hover:text-white active:scale-[0.98]"
              >
                <span>
                  {showAllHandles ? 'Fewer platforms' : 'Show 7 more platforms'}
                </span>
                {showAllHandles ? (
                  <ChevronUp size={14} />
                ) : (
                  <ChevronDown size={14} />
                )}
              </button>
            </GlassCard>

            {p.skills && p.skills.length > 0 && (
              <GlassCard padding="" className="p-5 sm:p-6">
                <h3 className="mb-4 flex items-center gap-2 border-b border-white/[0.06] pb-3 font-mono text-sm font-black tracking-widest text-[#B6F36B] uppercase">
                  <Sparkles size={14} className="text-[#B6F36B]" />
                  Expertise Tags
                </h3>
                <div className="flex flex-wrap gap-2">
                  {p.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-lg border border-[#B6F36B]/15 bg-[#B6F36B]/8 px-3 py-1.5 font-mono text-xs font-bold tracking-wide text-[#B6F36B] transition-colors hover:border-[#B6F36B]/30 hover:bg-[#B6F36B]/15"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </GlassCard>
            )}

            {slots.sidebarExtra}
          </div>
        )}

        <div className="profile-main space-y-5">
          {!hasLhsContent && (
            <GlassCard className="flex animate-fade-in items-center gap-4 p-4 text-left shadow-inner sm:p-5">
              <div className="shrink-0 rounded-xl border border-[#B6F36B]/40 bg-[#B6F36B]/10 p-3 text-[#B6F36B]">
                <Activity size={16} className="animate-pulse" />
              </div>
              <div>
                <h4 className="flex items-center gap-2 font-mono text-xs font-bold tracking-wider text-neutral-200 uppercase">
                  <span>Grid System Extended Layout</span>
                  <span className="rounded border border-[#B6F36B]/10 bg-[#B6F36B]/15 px-1.5 py-0.5 font-extrabold text-[10px] tracking-widest text-[#B6F36B] uppercase">
                    Active
                  </span>
                </h4>
                <p className="mt-1 text-[11px] leading-relaxed text-neutral-500">
                  Left sidebar widgets are empty. Right-side panels have
                  dynamically taken up the full 12-column viewport.
                </p>
              </div>
            </GlassCard>
          )}

          <GlassCard
            padding=""
            className="relative overflow-hidden p-5 text-left sm:p-6"
          >
            <div className="pointer-events-none absolute -top-12 -right-12 h-44 w-44 rounded-full bg-[#B6F36B]/8 blur-3xl" />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/[0.03] via-transparent to-transparent" />
            <h3 className="relative mb-4 flex items-center gap-2 border-b border-white/[0.06] pb-3 font-mono text-sm font-black tracking-widest text-[#B6F36B] uppercase">
              <Sparkles size={14} className="text-[#B6F36B]" />
              Professional Biography
            </h3>
            <p className="relative max-w-4xl text-sm leading-relaxed text-neutral-300 sm:text-base">
              {p.bio}
            </p>
          </GlassCard>

          {slots.main}
        </div>
      </div>
    </PageShell>
  );
}
