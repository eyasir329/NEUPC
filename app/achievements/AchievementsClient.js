'use client';

import { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import dynamic from 'next/dynamic';
import { cn } from '@/app/_lib/utils/utils';
import { blocksToPlainText } from '@/app/_lib/utils/content-blocks';
import { useHidePublicHeaderOnMobile } from '@/app/_hooks/useUiEffects';
import InlinePagination from '@/app/_components/ui/InlinePagination';
import StatTile from '@/app/_components/ui/StatTile';
import HeroAmbient from '@/app/_components/ui/HeroAmbient';
import ScrollCue from '@/app/_components/ui/ScrollCue';
import SectionHeading from '@/app/_components/ui/SectionHeading';
import FeaturedCarousel from '@/app/_components/ui/FeaturedCarousel';
import PhotoLightbox from '@/app/_components/ui/PhotoLightbox';
import {
  pageFadeUp as fadeUp,
  pageStagger as stagger,
  pageCardReveal as cardReveal,
  pageViewport as viewport,
} from '@/app/_components/motion/motion';

const ScrollToTop = dynamic(() => import('@/app/_components/ui/ScrollToTop'), {
  ssr: false,
});

// Only the detail modal renders the experience writeup, so keep the markdown /
// video machinery out of the initial grid bundle.
const ContentBlocksRenderer = dynamic(
  () => import('@/app/account/_components/events/EventContentRenderer'),
  { ssr: false }
);

function EmptyState({ icon, title, description, onClear }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={viewport}
      className="flex flex-col items-center gap-3 rounded-2xl py-16 text-center sm:py-24"
    >
      <div className="text-3xl">{icon}</div>
      <p className="font-heading text-base font-bold text-white sm:text-lg">
        {title}
      </p>
      <p className="font-mono text-[10px] tracking-[0.2em] text-zinc-600 uppercase">
        {description}
      </p>
      {onClear && (
        <button
          onClick={onClear}
          className="hover:border-neon-lime/30 hover:text-neon-lime mt-2 rounded-full border border-white/10 px-4 py-2 font-mono text-[10px] tracking-widest text-zinc-500 uppercase transition-colors"
        >
          Clear filters
        </button>
      )}
    </motion.div>
  );
}

// ---------------------------------------------------------------------------
// Animated counter for hero stats
// ---------------------------------------------------------------------------
function AnimatedCounter({ value, suffix = '' }) {
  const [display, setDisplay] = useState(0);
  const num = parseInt(value, 10) || 0;
  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  useEffect(() => {
    if (num === 0 || reducedMotion) return;
    let start = 0;
    const duration = 1200;
    const startTime = performance.now();
    const step = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      start = Math.round(eased * num);
      setDisplay(start);
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [num, reducedMotion]);
  return (
    <>
      {reducedMotion ? num : display}
      {suffix}
    </>
  );
}

// ---------------------------------------------------------------------------
// Search icon
// ---------------------------------------------------------------------------
function SearchIcon({ className }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
      />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Dropdown select for filters — same button-triggered listbox pattern as
// the Events page's CategorySelect, for a consistent filter UI site-wide.
// ---------------------------------------------------------------------------
function FilterSelect({ value, onChange, options, label }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const isFiltered = value !== 'All';

  useEffect(() => {
    function onClickOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    function onKeyDown(e) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', onClickOutside);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onClickOutside);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  return (
    <div ref={ref} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={label}
        className={cn(
          'flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3 py-1.5 font-mono text-[10px] font-bold tracking-wider uppercase transition-all',
          isFiltered
            ? 'border-neon-lime/30 bg-neon-lime/8 text-neon-lime'
            : 'hover:border-neon-lime/30 hover:text-neon-lime border border-white/10 bg-white/4 text-zinc-400'
        )}
      >
        <span className="truncate">{value}</span>
        <svg
          className={cn(
            'h-3 w-3 shrink-0 transition-transform duration-200',
            open && 'rotate-180'
          )}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2.5}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute top-full right-0 z-50 mt-1.5 max-h-64 min-w-full overflow-y-auto rounded-xl border border-white/10 bg-[#0e1018] shadow-xl shadow-black/50"
        >
          {options.map((opt) => {
            const active = value === opt;
            return (
              <button
                key={opt}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => {
                  onChange(opt);
                  setOpen(false);
                }}
                className={cn(
                  'flex min-h-[38px] w-full items-center justify-between gap-8 px-4 py-2.5 text-left font-mono text-[10px] tracking-wider whitespace-nowrap uppercase transition-colors',
                  active
                    ? 'bg-neon-lime/10 text-neon-lime'
                    : 'text-zinc-400 hover:bg-white/5 hover:text-white'
                )}
              >
                {opt}
                {active && (
                  <svg
                    className="h-3 w-3 shrink-0"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2.5}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

// Emoji icons for known achievement categories (presentation only).
// The category filter list itself is derived from achievement data.
const CATEGORY_ICONS = {
  All: '🏆',
  ICPC: '🌏',
  IUPC: '🏁',
  Contest: '⚔️',
  Hackathon: '💻',
  Individual: '⭐',
};
const DEFAULT_CATEGORY_ICON = '🏅';

const ACHIEVEMENT_PAGE_SIZE = 9;
const PARTICIPATION_PAGE_SIZE = 9;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Returns badge + emoji classes for a result string */
function getResultStyle(result) {
  if (!result) return null;
  const r = result.toLowerCase();
  if (/1st|first|champion|winner|gold|rank.?1\b|#1\b/.test(r))
    return {
      badge: 'border-amber-500/40 bg-amber-500/15 text-amber-300',
      emoji: '🥇',
    };
  if (/2nd|second|silver|rank.?2\b|#2\b/.test(r))
    return {
      badge: 'border-slate-400/40 bg-slate-400/10 text-slate-300',
      emoji: '🥈',
    };
  if (/3rd|third|bronze|rank.?3\b|#3\b/.test(r))
    return {
      badge: 'border-orange-500/40 bg-orange-500/15 text-orange-300',
      emoji: '🥉',
    };
  if (/finalist|final|top.?\d|semi/.test(r))
    return {
      badge: 'border-blue-500/30 bg-blue-500/10 text-blue-300',
      emoji: '🏅',
    };
  if (/qualified|qualify|selected/.test(r))
    return {
      badge: 'border-violet-500/30 bg-violet-500/10 text-violet-300',
      emoji: '✅',
    };
  if (/participant|participated/.test(r))
    return { badge: 'border-white/10 bg-white/5 text-white/50', emoji: '📋' };
  return {
    badge: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
    emoji: '🏅',
  };
}

/** Classify a result string into a higher-level tier (for filter use) */
function getResultTier(result) {
  if (!result) return 'Participant';
  const r = result.toLowerCase();
  if (
    /1st|first|champion|winner|gold|rank.?1\b|#1\b|2nd|second|silver|rank.?2\b|#2\b|3rd|third|bronze|rank.?3\b|#3\b/.test(
      r
    )
  )
    return 'Medalist';
  if (/finalist|final|top.?\d|semi/.test(r)) return 'Finalist';
  if (/qualified|qualify|selected/.test(r)) return 'Qualified';
  return 'Participant';
}

/** Render result text with `*` as superscript */
function ResultText({ text }) {
  return text.split('*').map((part, i, arr) =>
    i < arr.length - 1 ? (
      <span key={i}>
        {part}
        <sup>*</sup>
      </span>
    ) : (
      <span key={i}>{part}</span>
    )
  );
}

const PARTICIPATION_CATEGORY_COLORS = {
  'Competitive Programming': 'border-blue-500/30 bg-blue-500/10 text-blue-300',
  Hackathon: 'border-yellow-500/30 bg-yellow-500/10 text-yellow-300',
  ICPC: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
  IUPC: 'border-orange-500/30 bg-orange-500/10 text-orange-300',
  NCPC: 'border-lime-500/30 bg-lime-500/10 text-lime-300',
  'Web Development': 'border-cyan-500/30 bg-cyan-500/10 text-cyan-300',
  'AI / ML': 'border-purple-500/30 bg-purple-500/10 text-purple-300',
  Research: 'border-teal-500/30 bg-teal-500/10 text-teal-300',
  Internship: 'border-green-500/30 bg-green-500/10 text-green-300',
  'Academic Award': 'border-indigo-500/30 bg-indigo-500/10 text-indigo-300',
  'Club Milestone': 'border-rose-500/30 bg-rose-500/10 text-rose-300',
  Community: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
  Certification: 'border-sky-500/30 bg-sky-500/10 text-sky-300',
};

const PARTICIPATION_CATEGORY_EMOJI = {
  'Competitive Programming': '💻',
  Hackathon: '⚡',
  ICPC: '🏆',
  IUPC: '🥇',
  NCPC: '🌍',
  'Web Development': '🌐',
  'AI / ML': '🤖',
  Research: '🔬',
  Internship: '💼',
  'Academic Award': '🎓',
  'Club Milestone': '🏛',
  Community: '🤝',
  Certification: '📜',
};

// ---------------------------------------------------------------------------
// Percentile & Leaderboard Helpers
// ---------------------------------------------------------------------------

function getRankPercentileColor(topPercentage) {
  if (topPercentage <= 1)
    return {
      bar: 'bg-red-500',
      text: 'text-red-400',
      border: 'border-red-500/30',
      bg: 'bg-red-500/10',
    };
  if (topPercentage <= 5)
    return {
      bar: 'bg-orange-500',
      text: 'text-orange-400',
      border: 'border-orange-500/30',
      bg: 'bg-orange-500/10',
    };
  if (topPercentage <= 10)
    return {
      bar: 'bg-amber-500',
      text: 'text-amber-400',
      border: 'border-amber-500/30',
      bg: 'bg-amber-500/10',
    };
  if (topPercentage <= 25)
    return {
      bar: 'bg-yellow-500',
      text: 'text-yellow-400',
      border: 'border-yellow-500/30',
      bg: 'bg-yellow-500/10',
    };
  if (topPercentage <= 50)
    return {
      bar: 'bg-emerald-500',
      text: 'text-emerald-400',
      border: 'border-emerald-500/30',
      bg: 'bg-emerald-500/10',
    };
  if (topPercentage <= 75)
    return {
      bar: 'bg-cyan-500',
      text: 'text-cyan-400',
      border: 'border-cyan-500/30',
      bg: 'bg-cyan-500/10',
    };
  return {
    bar: 'bg-blue-500',
    text: 'text-blue-400',
    border: 'border-blue-500/30',
    bg: 'bg-blue-500/10',
  };
}

function parseResultRankTotal(result, contestName, contestTotals) {
  const fallback = {
    rank: null,
    total: null,
    topPercentage: null,
    percentile: null,
    hasRealTotal: false,
  };

  if (!result) return fallback;
  const cleaned = result.replace(/\*/g, '');

  // 1. "X out of Y"
  const outOfMatch = cleaned.match(/(\d+)\s+out\s+of\s+(\d+)/i);
  if (outOfMatch) {
    const rank = parseInt(outOfMatch[1], 10);
    const total = parseInt(outOfMatch[2], 10);
    if (rank > 0 && total > 0) {
      const topPercentage = (rank / total) * 100;
      const percentile = ((total - rank + 1) / total) * 100;
      return { rank, total, topPercentage, percentile, hasRealTotal: true };
    }
  }

  // 2. Standalone awards
  const lowercase = cleaned.toLowerCase();
  let rank = null;
  if (
    lowercase.includes('1st') ||
    lowercase.includes('champion') ||
    lowercase.includes('winner') ||
    lowercase.includes('first')
  ) {
    rank = 1;
  } else if (lowercase.includes('2nd') || lowercase.includes('second')) {
    rank = 2;
  } else if (lowercase.includes('3rd') || lowercase.includes('third')) {
    rank = 3;
  }

  if (rank !== null) {
    // Only compute a percentage when we know the contest's real field size
    // (from a prior "X out of Y" result for the same contest). Otherwise
    // showing e.g. "Top 1.0%" off a made-up total-of-100 would be a lie.
    const total = contestTotals[contestName];
    if (total) {
      const topPercentage = (rank / total) * 100;
      const percentile = ((total - rank + 1) / total) * 100;
      return { rank, total, topPercentage, percentile, hasRealTotal: true };
    }
    return {
      rank,
      total: null,
      topPercentage: null,
      percentile: null,
      hasRealTotal: false,
    };
  }

  return fallback;
}

function LeaderboardRankProgressBar({ topPercentage, className = '' }) {
  const percentile = 100 - topPercentage;
  const colors = getRankPercentileColor(topPercentage);
  const label = `Top ${topPercentage.toFixed(1)}% | Rank percentile: ${percentile.toFixed(1)}%`;

  return (
    <div
      className={cn('group/progress relative shrink-0', className)}
      title={label}
      role="img"
      aria-label={label}
    >
      <div className="relative h-10 w-2 rounded-full bg-white/10">
        <div
          className={cn(
            'absolute right-0 bottom-0 left-0 rounded-full transition-all duration-300',
            colors.bar
          )}
          style={{ height: `${percentile}%` }}
        />
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Hero — synced with Events page pattern
// ---------------------------------------------------------------------------
// (Hero is rendered inline in the main component below)

// ---------------------------------------------------------------------------
// Featured Achievements Carousel
// ---------------------------------------------------------------------------

function FeaturedAchievementBanner({ achievement, onSelect }) {
  const rs = getResultStyle(achievement.result);
  const variants = achievement.featured_photo?.variants ?? {};
  const image = achievement.featured_photo?.url;

  // Admin-set per-device crops, each matching its breakpoint's frame exactly.
  const mobileCrop = variants.banner_mobile?.url;
  const tabletCrop = variants.banner_tablet?.url;
  const desktopCrop = variants.banner_desktop?.url;
  // A crop only fills its frame edge-to-edge if one exists for that device.
  // Where none is set we fall back to showing the whole photo uncropped over
  // a blurred copy of itself, so nothing is ever cut off by default. The
  // backdrop is only pointless once every breakpoint is covered.
  const allCropped = Boolean(mobileCrop && tabletCrop && desktopCrop);

  // Photo-first: the whole banner is one button, and only result + title +
  // year sit on top of the image.
  return (
    <button
      type="button"
      onClick={() => onSelect?.(achievement)}
      aria-label={`Read the story of ${achievement.title}`}
      className="group focus-visible:ring-neon-lime relative block aspect-[4/3] w-full overflow-hidden rounded-2xl border border-white/8 bg-[#08090f] text-left focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#05060b] focus-visible:outline-none sm:aspect-[16/9] lg:aspect-[2/1]"
    >
      {/* Blurred backdrop — fills the letterbox left by object-contain, so it
          is only needed at breakpoints that have no crop of their own. */}
      {image && !allCropped && (
        <Image
          src={image}
          alt=""
          aria-hidden
          fill
          className={cn(
            'scale-110 object-cover opacity-40 blur-2xl',
            mobileCrop && 'hidden',
            tabletCrop ? 'sm:hidden' : 'sm:block',
            desktopCrop ? 'lg:hidden' : 'lg:block'
          )}
          sizes="(max-width: 1280px) 100vw, 1280px"
          unoptimized
        />
      )}

      {/* The photo. `picture` swaps in the crop cut for this breakpoint; the
          media queries mirror the frame's sm:/lg: aspect changes above.
          `display: contents` keeps the wrapper from adding an inline box of
          its own — only the absolutely-positioned img should lay out. */}
      <picture className="contents">
        {mobileCrop && (
          <source media="(max-width: 639px)" srcSet={mobileCrop} />
        )}
        {tabletCrop && (
          <source
            media="(min-width: 640px) and (max-width: 1023px)"
            srcSet={tabletCrop}
          />
        )}
        {desktopCrop && (
          <source media="(min-width: 1024px)" srcSet={desktopCrop} />
        )}
        <img
          src={image ?? '/placeholder-event.png'}
          alt={achievement.title || 'Featured achievement'}
          loading="lazy"
          decoding="async"
          className={cn(
            'absolute inset-0 h-full w-full object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]',
            // Cover only where a crop actually exists for that breakpoint —
            // otherwise contain, so an uncropped photo is never cut off.
            mobileCrop ? 'object-cover' : 'object-contain',
            tabletCrop ? 'sm:object-cover' : 'sm:object-contain',
            desktopCrop ? 'lg:object-cover' : 'lg:object-contain'
          )}
        />
      </picture>

      {/* Scrim — keeps the text legible over any photo without hiding it */}
      <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/90 via-black/30 to-transparent" />

      {/* Year — quiet, top-right, out of the photo's focal centre */}
      {achievement.year && (
        <span className="absolute top-3 right-3 rounded-full bg-black/45 px-2.5 py-1 font-mono text-[10px] font-bold tracking-widest text-white/80 backdrop-blur-md sm:top-5 sm:right-5">
          {achievement.year}
        </span>
      )}

      {/* Caption — result + title only */}
      <div className="absolute inset-x-4 bottom-4 sm:inset-x-6 sm:bottom-6 lg:inset-x-8 lg:bottom-8">
        <div className="max-w-3xl space-y-2.5 sm:space-y-3">
          {achievement.result && rs && (
            <span
              className={cn(
                'inline-flex max-w-full items-center gap-1.5 truncate rounded-full border px-3 py-1 font-mono text-[10px] font-bold tracking-widest uppercase backdrop-blur-md sm:text-[11px]',
                rs.badge
              )}
            >
              <span aria-hidden>{rs.emoji}</span>
              <ResultText text={achievement.result} />
            </span>
          )}

          <h3 className="font-heading line-clamp-2 text-2xl leading-[1.1] font-black text-white uppercase drop-shadow-[0_2px_12px_rgba(0,0,0,0.7)] sm:text-4xl sm:leading-[1.05] lg:text-5xl">
            {achievement.title}
          </h3>

          <span className="group-hover:text-neon-lime inline-flex items-center gap-1.5 font-mono text-[10px] font-bold tracking-widest text-white/70 uppercase transition-colors sm:text-[11px]">
            Read Story
            <span
              aria-hidden
              className="transition-transform group-hover:translate-x-1"
            >
              →
            </span>
          </span>
        </div>
      </div>
    </button>
  );
}

function FeaturedAchievementsCarousel({ items, onSelect }) {
  return (
    <FeaturedCarousel
      items={items}
      ariaLabel="Featured achievements"
      getKey={(a) => a.id}
      renderItem={(a) => (
        <FeaturedAchievementBanner achievement={a} onSelect={onSelect} />
      )}
    />
  );
}

// ---------------------------------------------------------------------------
// Achievement Detail Modal
// ---------------------------------------------------------------------------

/** Section heading with a consistent rhythm across the detail sheet. */
function SheetSection({ title, count, children, className }) {
  return (
    <section className={cn('border-t border-white/6 pt-7', className)}>
      <h3 className="mb-4 flex items-center gap-2 text-[11px] font-bold tracking-[0.14em] text-zinc-500 uppercase">
        {title}
        {count != null && (
          <span className="rounded-full bg-white/6 px-1.5 py-0.5 text-[10px] text-zinc-400 tabular-nums">
            {count}
          </span>
        )}
      </h3>
      {children}
    </section>
  );
}

/** One labelled fact in the at-a-glance grid. */
function FactCell({ label, children }) {
  return (
    <div className="min-w-0 px-4 py-3">
      <dt className="mb-1 text-[10px] font-bold tracking-[0.12em] text-zinc-600 uppercase">
        {label}
      </dt>
      <dd className="truncate text-sm font-medium text-zinc-200">{children}</dd>
    </div>
  );
}

function AchievementDetailModal({ achievement, onClose }) {
  const rs = getResultStyle(achievement.result);
  const categories = achievement.category
    ? achievement.category
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    : [];
  const participants = Array.isArray(achievement.participants)
    ? achievement.participants
    : [];
  const members = (achievement.member_achievements ?? []).map((m) => ({
    id: m.id,
    name: m.users?.full_name ?? 'Unknown member',
    username: m.users?.member_profiles?.username ?? null,
    avatarUrl: m.users?.avatar_url ?? null,
    position: m.position ?? null,
  }));
  const galleryImages = achievement.gallery_images ?? [];
  const [activePhoto, setActivePhoto] = useState(null);
  const [showAllPhotos, setShowAllPhotos] = useState(false);
  // 7 fills the widest layout exactly: the 2x2 lead tile leaves 2 cells in its
  // own two rows on a 4-col grid, then a full row of 4, and the +N tile takes
  // the 8th cell. Anything beyond that hides behind "+N more".
  const GALLERY_PREVIEW_COUNT = 7;
  const showOverflow =
    !showAllPhotos && galleryImages.length > GALLERY_PREVIEW_COUNT + 1;
  const visibleGallery = showOverflow
    ? galleryImages.slice(0, GALLERY_PREVIEW_COUNT)
    : galleryImages;
  const hiddenGalleryCount = galleryImages.length - visibleGallery.length;
  const closeButtonRef = useRef(null);
  const scrollRef = useRef(null);
  // Drives the sticky header: it only materialises once the hero has scrolled
  // away, so the title is never shown twice at once.
  const [headerSolid, setHeaderSolid] = useState(false);

  const variants = achievement.featured_photo?.variants ?? {};
  const heroImage = achievement.featured_photo?.url;
  const mobileCrop = variants.banner_mobile?.url;
  const tabletCrop = variants.banner_tablet?.url;
  const desktopCrop = variants.banner_desktop?.url;
  // Admin crops fill the frame edge-to-edge; without one for a breakpoint we
  // show the whole photo over a blurred copy so nothing is ever cut off.
  const allCropped = Boolean(mobileCrop && tabletCrop && desktopCrop);

  const dateLabel = achievement.achievement_date
    ? new Date(achievement.achievement_date).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    : null;

  useEffect(() => {
    const handler = (e) => {
      if (e.key === 'Escape') {
        if (activePhoto) setActivePhoto(null);
        else onClose();
      }
    };
    document.addEventListener('keydown', handler);
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handler);
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
    };
  }, [onClose, activePhoto]);

  // Move focus into the dialog on open so keyboard/screen-reader users
  // aren't left tabbing through the page behind the modal.
  useEffect(() => {
    closeButtonRef.current?.focus();
  }, []);

  // Swap the sticky header in once the hero has mostly scrolled away.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const onScroll = () => setHeaderSolid(el.scrollTop > 180);
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => el.removeEventListener('scroll', onScroll);
  }, []);

  // On a phone the sheet is full-bleed, so the site navbar would sit on top of
  // it and eat scarce vertical space. Restored automatically on close, since
  // this component unmounts with the modal.
  useHidePublicHeaderOnMobile();

  // Portal to <body> so `fixed inset-0` anchors to the viewport — any
  // transformed ancestor (framer-motion sections) would otherwise become
  // the containing block and the sheet would open in the wrong place.
  return createPortal(
    <motion.div
      className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4 sm:pt-24"
      onClick={onClose}
    >
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="absolute inset-0 bg-black/75 backdrop-blur-2xl"
      />

      {/* Sheet */}
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={achievement.title || 'Achievement details'}
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 40 }}
        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 flex max-h-[94dvh] w-full flex-col overflow-hidden rounded-t-3xl border border-white/10 bg-[#08090f] shadow-[0_-8px_80px_rgba(0,0,0,0.8)] sm:max-h-[calc(92vh-6rem)] sm:max-w-3xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* ── Sticky header — appears only after the hero scrolls away, so the
            title stays on screen for context without ever duplicating it. ── */}
        <div
          className={cn(
            'absolute inset-x-0 top-0 z-30 flex items-center gap-3 px-4 transition-all duration-300 sm:px-6',
            headerSolid
              ? 'border-b border-white/8 bg-[#08090f]/95 py-3 backdrop-blur-xl'
              : 'pointer-events-none py-4'
          )}
        >
          {/* Drag affordance for the mobile bottom sheet */}
          <div
            aria-hidden
            className={cn(
              'absolute top-2 left-1/2 h-1 w-10 -translate-x-1/2 rounded-full bg-white/25 transition-opacity sm:hidden',
              headerSolid ? 'opacity-0' : 'opacity-100'
            )}
          />
          <p
            className={cn(
              'min-w-0 flex-1 truncate text-sm font-bold text-white transition-opacity duration-200',
              headerSolid ? 'opacity-100' : 'opacity-0'
            )}
          >
            {achievement.title}
          </p>
          <button
            ref={closeButtonRef}
            onClick={onClose}
            aria-label="Close dialog"
            className="focus-visible:ring-neon-lime pointer-events-auto ml-auto flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/10 bg-black/60 text-white backdrop-blur-md transition-colors hover:bg-white/15 focus-visible:ring-2 focus-visible:outline-none"
          >
            <svg viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5">
              <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
            </svg>
          </button>
        </div>

        {/* ── Scroll region ── */}
        <div
          ref={scrollRef}
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {/* ── Hero — the crop for this breakpoint fills the frame; the title
              sits on the image so the most important text is above the fold.
              With no photo the frame collapses to a compact header rather than
              reserving 16:9 of empty space. ── */}
          <div
            className={cn(
              'relative w-full shrink-0 overflow-hidden bg-black',
              heroImage
                ? 'aspect-[4/3] sm:aspect-[16/9]'
                : 'bg-gradient-to-b from-white/6 to-transparent pt-14'
            )}
          >
            {heroImage && (
              <>
                {/* Blurred fill behind any breakpoint that has no crop of its own */}
                {!allCropped && (
                  <Image
                    src={heroImage}
                    alt=""
                    aria-hidden
                    fill
                    className={cn(
                      'scale-110 object-cover opacity-40 blur-2xl',
                      mobileCrop && 'hidden',
                      tabletCrop ? 'sm:hidden' : 'sm:block',
                      desktopCrop ? 'lg:hidden' : 'lg:block'
                    )}
                    unoptimized
                  />
                )}
                <picture className="contents">
                  {mobileCrop && (
                    <source media="(max-width: 639px)" srcSet={mobileCrop} />
                  )}
                  {tabletCrop && (
                    <source
                      media="(min-width: 640px) and (max-width: 1023px)"
                      srcSet={tabletCrop}
                    />
                  )}
                  {desktopCrop && (
                    <source media="(min-width: 1024px)" srcSet={desktopCrop} />
                  )}
                  <img
                    src={heroImage}
                    alt={achievement.title}
                    className={cn(
                      'absolute inset-0 h-full w-full',
                      // A crop is cut to this frame, so it can fill it. An
                      // uncropped source is contained so nothing is lost.
                      mobileCrop ? 'object-cover' : 'object-contain',
                      tabletCrop ? 'sm:object-cover' : 'sm:object-contain',
                      desktopCrop ? 'lg:object-cover' : 'lg:object-contain'
                    )}
                  />
                </picture>
              </>
            )}

            {/* Scrim — anchors the overlaid text and keeps it legible on any photo */}
            {heroImage && (
              <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-[#08090f] via-[#08090f]/85 to-transparent" />
            )}

            {achievement.is_featured && heroImage && (
              <span className="absolute top-16 left-4 inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/20 px-2.5 py-1 text-[10px] font-bold text-amber-300 backdrop-blur-sm sm:top-4 sm:left-6">
                ⭐ Featured
              </span>
            )}

            {/* Title block — overlaid on the photo, or in normal flow without one */}
            <div
              className={cn(
                'px-5 pb-5 sm:px-7 sm:pb-6',
                heroImage ? 'absolute inset-x-0 bottom-0' : 'relative pt-1'
              )}
            >
              <div className="mb-2.5 flex flex-wrap items-center gap-1.5">
                {rs && (
                  <span
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold',
                      rs.badge
                    )}
                  >
                    {rs.emoji} <ResultText text={achievement.result} />
                  </span>
                )}
                {/* With a photo this badge overlays the image instead */}
                {achievement.is_featured && !heroImage && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/20 px-2.5 py-1 text-[10px] font-bold text-amber-300">
                    ⭐ Featured
                  </span>
                )}
                {categories.map((cat) => (
                  <span
                    key={cat}
                    className="rounded-full border border-white/12 bg-black/40 px-2.5 py-1 text-[10px] font-semibold text-zinc-200 backdrop-blur-sm"
                  >
                    {cat}
                  </span>
                ))}
              </div>
              <h2
                className={cn(
                  'font-heading text-2xl leading-[1.1] font-black tracking-tight text-balance text-white sm:text-4xl',
                  heroImage && 'drop-shadow-lg'
                )}
              >
                {achievement.title}
              </h2>
            </div>
          </div>

          {/* ── Body ── */}
          <div className="space-y-7 px-5 pt-6 pb-10 sm:px-7">
            {/* At a glance — every key fact in one scannable grid, replacing
                the meta scattered across three regions before. */}
            <dl className="grid grid-cols-2 divide-x divide-y divide-white/6 overflow-hidden rounded-2xl border border-white/8 bg-white/[0.02] sm:grid-cols-4 sm:divide-y-0">
              <FactCell label="Event">
                {achievement.contest_url ? (
                  <a
                    href={achievement.contest_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-neon-lime underline decoration-white/20 underline-offset-2 transition-colors"
                  >
                    {achievement.contest_name}
                  </a>
                ) : (
                  (achievement.contest_name ?? '—')
                )}
              </FactCell>
              <FactCell label="Result">
                <ResultText text={achievement.result ?? '—'} />
              </FactCell>
              <FactCell label={dateLabel ? 'Date' : 'Year'}>
                {dateLabel ?? achievement.year ?? '—'}
              </FactCell>
              <FactCell label="Platform">
                {achievement.platform ?? '—'}
              </FactCell>
            </dl>

            {/* Primary actions — real buttons at a proper touch size, replacing
                the 10px uppercase pills that were easy to miss. */}
            {(achievement.contest_url || achievement.profile_url) && (
              <div className="flex flex-wrap gap-2.5">
                {achievement.contest_url && (
                  <a
                    href={achievement.contest_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:bg-neon-lime/90 bg-neon-lime inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold text-black transition-colors sm:flex-none"
                  >
                    Contest page
                    <span aria-hidden>↗</span>
                  </a>
                )}
                {achievement.profile_url && (
                  <a
                    href={achievement.profile_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-white/12 bg-white/5 px-4 text-sm font-semibold text-zinc-200 transition-colors hover:border-white/25 hover:bg-white/10 sm:flex-none"
                  >
                    Profile
                    <span aria-hidden>↗</span>
                  </a>
                )}
              </div>
            )}

            {/* Experience — rich content blocks, falling back to the legacy
                plain-text description for rows written before the blocks field. */}
            {achievement.experience_blocks?.length ? (
              <SheetSection title="The story">
                <div className="event-viewer text-sm leading-relaxed text-zinc-300">
                  <ContentBlocksRenderer
                    content={achievement.experience_blocks}
                  />
                </div>
              </SheetSection>
            ) : (
              achievement.description && (
                <SheetSection title="The story">
                  <p className="text-sm leading-relaxed text-zinc-400">
                    {achievement.description}
                  </p>
                </SheetSection>
              )
            )}

            {/* Members / Team */}
            {(members.length > 0 ||
              participants.length > 0 ||
              achievement.team_name) && (
              <SheetSection
                title={achievement.is_team ? 'Team' : 'Participants'}
                count={members.length || participants.length || null}
              >
                {achievement.team_name && (
                  <p className="-mt-1 mb-3 text-sm font-semibold text-sky-300">
                    {achievement.team_name}
                  </p>
                )}
                {members.length > 0 ? (
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {members.map((m) => {
                      const inner = (
                        <>
                          <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full border border-white/10 bg-white/5">
                            {m.avatarUrl ? (
                              <Image
                                src={m.avatarUrl}
                                alt={m.name}
                                width={40}
                                height={40}
                                className="h-full w-full object-cover"
                                unoptimized
                              />
                            ) : (
                              <span className="flex h-full w-full items-center justify-center text-xs font-bold text-gray-500">
                                {m.name[0]?.toUpperCase()}
                              </span>
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="group-hover/member:text-neon-lime truncate text-sm font-semibold text-gray-100 transition-colors">
                              {m.name}
                            </p>
                            {(m.username || m.position) && (
                              <p className="truncate font-mono text-[10px] text-gray-500">
                                {m.username ? `@${m.username}` : ''}
                                {m.username && m.position ? ' · ' : ''}
                                {m.position ?? ''}
                              </p>
                            )}
                          </div>
                          {m.username && (
                            <span className="group-hover/member:text-neon-lime shrink-0 text-xs text-gray-600 transition-colors">
                              ↗
                            </span>
                          )}
                        </>
                      );
                      return m.username ? (
                        <Link
                          key={m.id}
                          href={`/user/${m.username}`}
                          className="group/member hover:border-neon-lime/40 flex min-h-14 items-center gap-3 rounded-xl border border-white/8 bg-white/[0.03] px-3 py-2 transition-colors hover:bg-white/[0.07]"
                        >
                          {inner}
                        </Link>
                      ) : (
                        <div
                          key={m.id}
                          className="flex min-h-14 items-center gap-3 rounded-xl border border-white/8 bg-white/[0.03] px-3 py-2"
                        >
                          {inner}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  participants.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {participants.map((p, i) => (
                        <span
                          key={i}
                          className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-gray-300"
                        >
                          {p}
                        </span>
                      ))}
                    </div>
                  )
                )}
              </SheetSection>
            )}

            {/* Gallery grid */}
            {galleryImages.length > 0 && (
              <SheetSection title="Gallery" count={galleryImages.length}>
                {/* Column count rises with the space actually available inside
                    the sheet (it caps at max-w-3xl), so a phone gets two large
                    tappable thumbs rather than three cramped ~110px ones.
                    The first photo spans 2×2 to give the set a focal point.
                    Steps are deliberately late: because the lead tile occupies
                    two columns, adding a column too early makes the remaining
                    thumbs *smaller* than they were on a narrower screen. */}
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-2.5 md:grid-cols-4">
                  {visibleGallery.map((img, i) => (
                    <button
                      key={img.id ?? i}
                      onClick={() => setActivePhoto(img)}
                      aria-label={`View photo ${i + 1} of ${galleryImages.length}`}
                      className={cn(
                        'group focus-visible:ring-neon-lime relative aspect-square overflow-hidden rounded-xl border border-white/10 transition-all duration-300 hover:border-white/30 focus-visible:ring-2 focus-visible:outline-none',
                        // A lead image large enough to actually read the photo,
                        // but only where there are enough columns to spare one.
                        i === 0 &&
                          galleryImages.length > 2 &&
                          'col-span-2 row-span-2'
                      )}
                    >
                      <Image
                        src={img.url}
                        alt={img.name ?? `Photo ${i + 1}`}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-110"
                        // Mirrors the column counts above so the browser can
                        // pick a sensibly-sized source at each breakpoint.
                        sizes={
                          i === 0 && galleryImages.length > 2
                            ? '(min-width: 768px) 356px, (min-width: 640px) 50vw, 100vw'
                            : '(min-width: 768px) 178px, (min-width: 640px) 33vw, 50vw'
                        }
                        unoptimized
                      />
                      {/* Persistent bottom scrim + icon so the thumbnail reads
                          as an interactive control, not a static image. */}
                      <span className="absolute inset-x-0 bottom-0 flex h-8 items-end justify-end bg-gradient-to-t from-black/70 to-transparent p-1.5 opacity-70 transition-opacity group-hover:opacity-100">
                        <svg
                          className="h-3.5 w-3.5 text-white drop-shadow"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          aria-hidden
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v6m3-3H7"
                          />
                        </svg>
                      </span>
                    </button>
                  ))}

                  {/* Overflow tile — keeps a long gallery from pushing the rest
                      of the sheet off-screen, and opens the lightbox at the
                      first hidden photo so nothing becomes unreachable. */}
                  {hiddenGalleryCount > 0 && (
                    <button
                      onClick={() => setShowAllPhotos(true)}
                      aria-label={`Show all ${galleryImages.length} photos`}
                      className="group focus-visible:ring-neon-lime relative aspect-square overflow-hidden rounded-xl border border-white/10 bg-white/[0.03] transition-colors hover:border-white/30 hover:bg-white/[0.07] focus-visible:ring-2 focus-visible:outline-none"
                    >
                      <Image
                        src={galleryImages[visibleGallery.length].url}
                        alt=""
                        aria-hidden
                        fill
                        className="object-cover opacity-25 transition-opacity group-hover:opacity-40"
                        sizes="(min-width: 768px) 178px, (min-width: 640px) 33vw, 50vw"
                        unoptimized
                      />
                      <span className="absolute inset-0 flex flex-col items-center justify-center gap-0.5">
                        <span className="text-lg font-black text-white tabular-nums">
                          +{hiddenGalleryCount}
                        </span>
                        <span className="text-[10px] font-semibold tracking-wider text-zinc-300 uppercase">
                          More
                        </span>
                      </span>
                    </button>
                  )}
                </div>
              </SheetSection>
            )}
          </div>
        </div>
      </motion.div>

      {/* ── Gallery lightbox (nested above the sheet) ── */}
      {activePhoto && (
        <PhotoLightbox
          photos={galleryImages}
          activePhoto={activePhoto}
          onClose={() => setActivePhoto(null)}
          onSelect={setActivePhoto}
        />
      )}
    </motion.div>,
    document.body
  );
}

// ---------------------------------------------------------------------------
// Participation Detail Modal
// ---------------------------------------------------------------------------

function ParticipationDetailModal({ record, onClose }) {
  const rs = getResultStyle(record.result);
  const catColor =
    PARTICIPATION_CATEGORY_COLORS[record.category] ??
    'border-slate-500/30 bg-slate-500/10 text-slate-300';
  const members = record.team_members ?? [];
  const photos = record.photos ?? [];
  const [activePhoto, setActivePhoto] = useState(null);
  const closeButtonRef = useRef(null);
  const scrollRef = useRef(null);
  // Drives the sticky header: it only materialises once the hero has scrolled
  // away, so the title is never shown twice at once.
  const [headerSolid, setHeaderSolid] = useState(false);

  const heroImage = record.featured_photo?.url;

  const dateLabel = record.participation_date
    ? new Date(record.participation_date).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    : null;

  useEffect(() => {
    const handler = (e) => {
      if (e.key === 'Escape') {
        if (activePhoto) setActivePhoto(null);
        else onClose();
      }
    };
    document.addEventListener('keydown', handler);
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handler);
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
    };
  }, [onClose, activePhoto]);

  // Move focus into the dialog on open so keyboard/screen-reader users
  // aren't left tabbing through the page behind the modal.
  useEffect(() => {
    closeButtonRef.current?.focus();
  }, []);

  // Swap the sticky header in once the hero has mostly scrolled away.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const onScroll = () => setHeaderSolid(el.scrollTop > 180);
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => el.removeEventListener('scroll', onScroll);
  }, []);

  // On a phone the sheet is full-bleed, so the site navbar would sit on top of
  // it and eat scarce vertical space. Restored automatically on close, since
  // this component unmounts with the modal.
  useHidePublicHeaderOnMobile();

  // Portal to <body> so `fixed inset-0` anchors to the viewport — any
  // transformed ancestor (framer-motion sections) would otherwise become
  // the containing block and the sheet would open in the wrong place.
  return createPortal(
    <motion.div
      className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4 sm:pt-24"
      onClick={onClose}
    >
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="absolute inset-0 bg-black/75 backdrop-blur-2xl"
      />

      {/* Sheet */}
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={record.contest_name || 'Participation details'}
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 40 }}
        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 flex max-h-[94dvh] w-full flex-col overflow-hidden rounded-t-3xl border border-white/10 bg-[#08090f] shadow-[0_-8px_80px_rgba(0,0,0,0.8)] sm:max-h-[calc(92vh-6rem)] sm:max-w-3xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* ── Sticky header — appears only after the hero scrolls away, so the
            title stays on screen for context without ever duplicating it. ── */}
        <div
          className={cn(
            'absolute inset-x-0 top-0 z-30 flex items-center gap-3 px-4 transition-all duration-300 sm:px-6',
            headerSolid
              ? 'border-b border-white/8 bg-[#08090f]/95 py-3 backdrop-blur-xl'
              : 'pointer-events-none py-4'
          )}
        >
          {/* Drag affordance for the mobile bottom sheet */}
          <div
            aria-hidden
            className={cn(
              'absolute top-2 left-1/2 h-1 w-10 -translate-x-1/2 rounded-full bg-white/25 transition-opacity sm:hidden',
              headerSolid ? 'opacity-0' : 'opacity-100'
            )}
          />
          <p
            className={cn(
              'min-w-0 flex-1 truncate text-sm font-bold text-white transition-opacity duration-200',
              headerSolid ? 'opacity-100' : 'opacity-0'
            )}
          >
            {record.contest_name}
          </p>
          <button
            ref={closeButtonRef}
            onClick={onClose}
            aria-label="Close dialog"
            className="focus-visible:ring-neon-lime pointer-events-auto ml-auto flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/10 bg-black/60 text-white backdrop-blur-md transition-colors hover:bg-white/15 focus-visible:ring-2 focus-visible:outline-none"
          >
            <svg viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5">
              <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
            </svg>
          </button>
        </div>

        {/* ── Scroll region ── */}
        <div
          ref={scrollRef}
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {/* ── Hero — full photo, contained over a blurred backdrop so nothing
              is ever cut off. With no photo the frame collapses to a compact
              header rather than reserving 16:9 of empty space. ── */}
          <div
            className={cn(
              'relative w-full shrink-0 overflow-hidden bg-black',
              heroImage
                ? 'aspect-[4/3] sm:aspect-[16/9]'
                : 'bg-gradient-to-b from-white/6 to-transparent pt-14'
            )}
          >
            {heroImage && (
              <>
                <Image
                  src={heroImage}
                  alt=""
                  aria-hidden
                  fill
                  className="scale-110 object-cover opacity-40 blur-2xl"
                  unoptimized
                />
                <Image
                  src={heroImage}
                  alt={record.contest_name}
                  fill
                  className="absolute inset-0 h-full w-full object-contain"
                  unoptimized
                />
              </>
            )}

            {/* Scrim — anchors the overlaid text and keeps it legible on any photo */}
            {heroImage && (
              <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-[#08090f] via-[#08090f]/85 to-transparent" />
            )}

            {/* Title block — overlaid on the photo, or in normal flow without one */}
            <div
              className={cn(
                'px-5 pb-5 sm:px-7 sm:pb-6',
                heroImage ? 'absolute inset-x-0 bottom-0' : 'relative pt-1'
              )}
            >
              <div className="mb-2.5 flex flex-wrap items-center gap-1.5">
                {rs && (
                  <span
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold',
                      rs.badge
                    )}
                  >
                    {rs.emoji} <ResultText text={record.result} />
                  </span>
                )}
                {record.category && (
                  <span
                    className={cn(
                      'rounded-full border px-2.5 py-1 text-[10px] font-semibold backdrop-blur-sm',
                      catColor
                    )}
                  >
                    {record.category}
                  </span>
                )}
              </div>
              <h2
                className={cn(
                  'font-heading text-2xl leading-[1.1] font-black tracking-tight text-balance text-white sm:text-4xl',
                  heroImage && 'drop-shadow-lg'
                )}
              >
                {record.contest_name}
              </h2>
            </div>
          </div>

          {/* ── Body ── */}
          <div className="space-y-7 px-5 pt-6 pb-10 sm:px-7">
            {/* At a glance — every key fact in one scannable grid, mirroring
                the achievement sheet's layout. */}
            <dl className="grid grid-cols-2 divide-x divide-y divide-white/6 overflow-hidden rounded-2xl border border-white/8 bg-white/[0.02] sm:grid-cols-4 sm:divide-y-0">
              <FactCell label="Result">
                <ResultText text={record.result ?? '—'} />
              </FactCell>
              <FactCell label={dateLabel ? 'Date' : 'Year'}>
                {dateLabel ?? record.year ?? '—'}
              </FactCell>
              <FactCell label="Category">{record.category ?? '—'}</FactCell>
              <FactCell label="Type">
                {record.is_team ? 'Team' : 'Individual'}
              </FactCell>
            </dl>

            {/* Primary actions — real buttons at a proper touch size */}
            {record.contest_url && (
              <div className="flex flex-wrap gap-2.5">
                <a
                  href={record.contest_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:bg-neon-lime/90 bg-neon-lime inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold text-black transition-colors sm:flex-none"
                >
                  Contest page
                  <span aria-hidden>↗</span>
                </a>
              </div>
            )}

            {/* Linked achievement */}
            {record.achievements && (
              <div className="rounded-xl border border-violet-500/20 bg-violet-500/8 px-4 py-3">
                <p className="mb-0.5 text-[10px] font-bold tracking-widest text-zinc-500 uppercase">
                  Related achievement
                </p>
                <p className="text-sm font-semibold text-violet-200">
                  {record.achievements.title}
                </p>
              </div>
            )}

            {/* Notes */}
            {record.notes && (
              <SheetSection title="Notes">
                <p className="text-sm leading-relaxed text-zinc-400">
                  {record.notes}
                </p>
              </SheetSection>
            )}

            {/* Lead member + team */}
            {(record.users || members.length > 0) && (
              <SheetSection
                title={record.is_team ? 'Team' : 'Participant'}
                count={members.length || null}
              >
                {record.team_name && (
                  <p className="-mt-1 mb-3 text-sm font-semibold text-sky-300">
                    {record.team_name}
                  </p>
                )}
                {record.users && (
                  <div className="mb-3 flex items-center gap-3">
                    <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full bg-white/10 ring-2 ring-white/10">
                      {record.users.avatar_url ? (
                        <Image
                          src={record.users.avatar_url}
                          alt={record.users.full_name ?? ''}
                          width={36}
                          height={36}
                          className="h-full w-full object-cover"
                          unoptimized
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-sm font-bold text-white/50">
                          {(record.users.full_name?.[0] ?? '?').toUpperCase()}
                        </div>
                      )}
                    </div>
                    <p className="flex-1 text-sm font-semibold text-white/85">
                      {record.users.full_name}
                    </p>
                  </div>
                )}
                {members.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {members.map((m, i) => (
                      <span
                        key={i}
                        className={cn(
                          'inline-flex items-center rounded-full px-3 py-1 text-xs',
                          m.type === 'club'
                            ? 'bg-emerald-500/10 text-emerald-300/80'
                            : m.type === 'guest'
                              ? 'bg-sky-500/10 text-sky-300/80'
                              : 'bg-white/5 text-white/50'
                        )}
                      >
                        {m.profile_url ? (
                          <a
                            href={m.profile_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="underline underline-offset-2 hover:text-white"
                          >
                            {m.name}
                          </a>
                        ) : (
                          m.name
                        )}
                      </span>
                    ))}
                  </div>
                )}
              </SheetSection>
            )}

            {/* Photos grid — matches the achievement sheet's gallery grid */}
            {photos.length > 0 && (
              <SheetSection title="Photos" count={photos.length}>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-2.5 md:grid-cols-4">
                  {photos.map((img, i) => (
                    <button
                      key={img.id ?? i}
                      onClick={() => setActivePhoto(img)}
                      aria-label={`View photo ${i + 1} of ${photos.length}`}
                      className={cn(
                        'group focus-visible:ring-neon-lime relative aspect-square overflow-hidden rounded-xl border border-white/10 transition-all duration-300 hover:border-white/30 focus-visible:ring-2 focus-visible:outline-none',
                        i === 0 && photos.length > 2 && 'col-span-2 row-span-2'
                      )}
                    >
                      <Image
                        src={img.url}
                        alt={img.name ?? `Photo ${i + 1}`}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-110"
                        sizes={
                          i === 0 && photos.length > 2
                            ? '(min-width: 768px) 356px, (min-width: 640px) 50vw, 100vw'
                            : '(min-width: 768px) 178px, (min-width: 640px) 33vw, 50vw'
                        }
                        unoptimized
                      />
                      <span className="absolute inset-x-0 bottom-0 flex h-8 items-end justify-end bg-gradient-to-t from-black/70 to-transparent p-1.5 opacity-70 transition-opacity group-hover:opacity-100">
                        <svg
                          className="h-3.5 w-3.5 text-white drop-shadow"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          aria-hidden
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v6m3-3H7"
                          />
                        </svg>
                      </span>
                    </button>
                  ))}
                </div>
              </SheetSection>
            )}
          </div>
        </div>
      </motion.div>

      {/* ── Photo lightbox (nested above the sheet) ── */}
      {activePhoto && (
        <PhotoLightbox
          photos={photos}
          activePhoto={activePhoto}
          onClose={() => setActivePhoto(null)}
          onSelect={setActivePhoto}
        />
      )}
    </motion.div>,
    document.body
  );
}

// ---------------------------------------------------------------------------
// Achievement Card — uniform height via flex column
// ---------------------------------------------------------------------------

function AchievementCard({ achievement, onClick }) {
  const rs = getResultStyle(achievement.result);
  const categories = achievement.category
    ? achievement.category
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    : [];
  const participants = Array.isArray(achievement.participants)
    ? achievement.participants
    : [];
  const cardMembers = (achievement.member_achievements ?? []).map((m) => ({
    id: m.id,
    name: m.users?.full_name ?? 'Member',
    avatarUrl: m.users?.avatar_url ?? null,
  }));

  return (
    <div
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick();
        }
      }}
      aria-label={`View details for ${achievement.title}`}
      className="group focus-visible:ring-neon-lime/50 hover:border-neon-lime/40 relative flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl border border-white/8 bg-[#08090f] transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_24px_60px_-20px_rgba(182,243,107,0.35)] focus-visible:ring-2 focus-visible:outline-none"
    >
      {/* Accent glow line on hover */}
      <div className="via-neon-lime/70 pointer-events-none absolute inset-x-0 top-0 z-10 h-px bg-linear-to-r from-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

      {/* Cover image */}
      <div className="relative h-48 w-full shrink-0 overflow-hidden rounded-t-2xl">
        <Image
          src={
            achievement.featured_photo?.variants?.featured?.url ||
            achievement.featured_photo?.url ||
            '/placeholder-event.png'
          }
          alt={achievement.featured_photo?.name ?? achievement.title}
          fill
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-110"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          unoptimized
        />
        <div className="absolute inset-0 bg-linear-to-t from-[#08090f] via-[#08090f]/40 to-transparent" />
        <div className="bg-neon-lime/0 group-hover:bg-neon-lime/[0.04] absolute inset-0 transition-colors duration-500" />
        {/* Top badges row */}
        <div className="absolute top-3 right-3 left-3 flex items-center justify-end gap-1.5">
          {rs && (
            <span
              className={cn(
                'inline-flex max-w-[65%] items-center gap-1 truncate rounded-full border px-2 py-0.5 font-mono text-[9px] font-bold backdrop-blur-md',
                rs.badge
              )}
            >
              {rs.emoji} <ResultText text={achievement.result} />
            </span>
          )}
          {achievement.year && (
            <span className="shrink-0 rounded-lg bg-black/60 px-2 py-0.5 font-mono text-[10px] font-bold text-white backdrop-blur-sm">
              {achievement.year}
            </span>
          )}
        </div>
        {achievement.is_featured && (
          <div className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/15 px-2 py-0.5 font-mono text-[9px] font-bold text-amber-300 backdrop-blur-md">
            ⭐ Featured
          </div>
        )}
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-5">
        {/* Category + platform tags */}
        {(categories.length > 0 || achievement.platform) && (
          <div className="mb-3 flex flex-wrap gap-1.5">
            {categories.slice(0, 2).map((cat) => (
              <span
                key={cat}
                className="rounded-full border border-white/10 bg-white/4 px-2.5 py-0.5 font-mono text-[9px] font-bold text-zinc-400 uppercase"
              >
                {cat}
              </span>
            ))}
            {achievement.platform && (
              <span className="border-neon-lime/20 bg-neon-lime/5 text-neon-lime/80 inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[9px] font-bold uppercase">
                {achievement.platform}
              </span>
            )}
          </div>
        )}

        <h3 className="font-heading group-hover:text-neon-lime mb-2 line-clamp-2 text-lg font-black tracking-tight text-white uppercase transition-colors">
          {achievement.title}
        </h3>

        {achievement.contest_name && (
          <p className="mb-2 line-clamp-1 font-mono text-[11px] text-zinc-500">
            {achievement.contest_name}
          </p>
        )}

        {achievement.description && (
          <p className="mb-3 line-clamp-2 text-sm leading-relaxed font-light text-zinc-500">
            {achievement.description}
          </p>
        )}

        <div className="mt-auto" />

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 border-t border-white/6 pt-3.5">
          <div className="flex min-w-0 items-center gap-2 font-mono text-[10px] text-zinc-500">
            {cardMembers.length > 0 ? (
              <>
                <span className="flex -space-x-2">
                  {cardMembers.slice(0, 3).map((m) => (
                    <span
                      key={m.id}
                      title={m.name}
                      className="h-6 w-6 shrink-0 overflow-hidden rounded-full border-2 border-[#08090f] bg-white/10"
                    >
                      {m.avatarUrl ? (
                        <Image
                          src={m.avatarUrl}
                          alt={m.name}
                          width={24}
                          height={24}
                          className="h-full w-full object-cover"
                          unoptimized
                        />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center text-[9px] font-bold text-zinc-400">
                          {m.name[0]?.toUpperCase()}
                        </span>
                      )}
                    </span>
                  ))}
                  {cardMembers.length > 3 && (
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-[#08090f] bg-white/10 text-[8px] font-bold text-zinc-300">
                      +{cardMembers.length - 3}
                    </span>
                  )}
                </span>
                <span className="max-w-[110px] truncate">
                  {achievement.is_team && achievement.team_name
                    ? achievement.team_name
                    : cardMembers.length === 1
                      ? cardMembers[0].name
                      : `${cardMembers.length} members`}
                </span>
              </>
            ) : achievement.is_team ? (
              <>
                <span>👥</span>
                <span className="max-w-[130px] truncate">
                  {achievement.team_name ?? 'Team'}
                </span>
              </>
            ) : participants.length > 0 ? (
              <>
                <span>👤</span>
                <span className="max-w-[130px] truncate">
                  {participants[0]}
                </span>
              </>
            ) : null}
          </div>
          <span className="border-neon-lime/20 bg-neon-lime/5 text-neon-lime group-hover:border-neon-lime/50 group-hover:bg-neon-lime inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono text-[10px] font-bold tracking-wider uppercase transition-all duration-300 group-hover:text-black">
            Read Story
            <svg
              className="h-3 w-3 transition-transform duration-300 group-hover:translate-x-0.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 5l7 7-7 7"
              />
            </svg>
          </span>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Participation Card — professional, fully responsive
// ---------------------------------------------------------------------------

function ParticipationRecordCard({ record, onClick }) {
  const catEmoji = PARTICIPATION_CATEGORY_EMOJI[record.category] ?? '🎯';
  const members = record.team_members ?? [];
  const rs = getResultStyle(record.result);

  return (
    <div
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick();
        }
      }}
      aria-label={`View details for ${record.contest_name}`}
      className="group focus-visible:ring-neon-lime/50 hover:border-neon-lime/40 relative flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl border border-white/8 bg-[#08090f] transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_24px_60px_-20px_rgba(182,243,107,0.35)] focus-visible:ring-2 focus-visible:outline-none"
    >
      {/* Accent glow line on hover */}
      <div className="via-neon-lime/70 pointer-events-none absolute inset-x-0 top-0 z-10 h-px bg-linear-to-r from-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

      {/* Cover image */}
      <div className="relative h-48 w-full shrink-0 overflow-hidden rounded-t-2xl">
        <Image
          src={record.featured_photo?.url ?? '/placeholder-event.png'}
          alt={record.featured_photo?.name ?? record.contest_name}
          fill
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-110"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          unoptimized
        />
        <div className="absolute inset-0 bg-linear-to-t from-[#08090f] via-[#08090f]/40 to-transparent" />
        <div className="bg-neon-lime/0 group-hover:bg-neon-lime/[0.04] absolute inset-0 transition-colors duration-500" />
        {/* Top badges row */}
        <div className="absolute top-3 right-3 left-3 flex items-center justify-end gap-1.5">
          {rs && (
            <span
              className={cn(
                'inline-flex max-w-[65%] items-center gap-1 truncate rounded-full border px-2 py-0.5 font-mono text-[9px] font-bold backdrop-blur-md',
                rs.badge
              )}
            >
              {rs.emoji} <ResultText text={record.result} />
            </span>
          )}
          {record.year && (
            <span className="shrink-0 rounded-lg bg-black/60 px-2 py-0.5 font-mono text-[10px] font-bold text-white backdrop-blur-sm">
              {record.year}
            </span>
          )}
        </div>
        {record.is_team && (
          <div className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full border border-sky-500/30 bg-sky-500/15 px-2 py-0.5 font-mono text-[9px] font-bold text-sky-300 backdrop-blur-md">
            👥 Team
          </div>
        )}
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-5">
        {/* Category + achievement tags */}
        {(record.category || record.achievements) && (
          <div className="mb-3 flex flex-wrap gap-1.5">
            {record.category && (
              <span className="rounded-full border border-white/10 bg-white/4 px-2.5 py-0.5 font-mono text-[9px] font-bold text-zinc-400 uppercase">
                {catEmoji} {record.category}
              </span>
            )}
            {record.achievements && (
              <span className="inline-flex items-center gap-1 rounded-full border border-violet-500/20 bg-violet-500/8 px-2.5 py-0.5 font-mono text-[9px] font-bold text-violet-300 uppercase">
                🏆 {record.achievements.title}
              </span>
            )}
          </div>
        )}

        <h3 className="font-heading group-hover:text-neon-lime mb-2 line-clamp-2 text-lg font-black tracking-tight text-white uppercase transition-colors">
          {record.contest_name}
        </h3>

        {record.notes && (
          <p className="mb-3 line-clamp-2 text-sm leading-relaxed font-light text-zinc-500">
            {record.notes}
          </p>
        )}

        <div className="mt-auto" />

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 border-t border-white/6 pt-3.5">
          <div className="flex min-w-0 items-center gap-2 font-mono text-[10px] text-zinc-500">
            {record.is_team && members.length > 0 ? (
              <>
                <span className="flex -space-x-2">
                  {members.slice(0, 3).map((m, i) => (
                    <span
                      key={i}
                      title={m.name}
                      className="flex h-6 w-6 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[#08090f] bg-white/10 text-[9px] font-bold text-zinc-400"
                    >
                      {(m.name?.[0] ?? '?').toUpperCase()}
                    </span>
                  ))}
                  {members.length > 3 && (
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-[#08090f] bg-white/10 text-[8px] font-bold text-zinc-300">
                      +{members.length - 3}
                    </span>
                  )}
                </span>
                <span className="max-w-[110px] truncate">
                  {record.team_name || 'Team'}
                </span>
              </>
            ) : record.is_team ? (
              <>
                <span>👥</span>
                <span className="max-w-[130px] truncate">
                  {record.team_name ?? 'Team'}
                </span>
              </>
            ) : (
              <>
                <span className="bg-neon-lime/15 ring-neon-lime/20 relative h-6 w-6 shrink-0 overflow-hidden rounded-full ring-1">
                  {record.users?.avatar_url ? (
                    <Image
                      src={record.users.avatar_url}
                      alt={record.users.full_name ?? ''}
                      width={24}
                      height={24}
                      className="h-full w-full object-cover"
                      unoptimized
                    />
                  ) : (
                    <span className="text-neon-lime flex h-full w-full items-center justify-center text-[9px] font-bold">
                      {(record.users?.full_name?.[0] ?? '?').toUpperCase()}
                    </span>
                  )}
                </span>
                <span className="max-w-[130px] truncate">
                  {record.users?.full_name ?? 'Unknown'}
                </span>
              </>
            )}
          </div>
          <span className="border-neon-lime/20 bg-neon-lime/5 text-neon-lime group-hover:border-neon-lime/50 group-hover:bg-neon-lime inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono text-[10px] font-bold tracking-wider uppercase transition-all duration-300 group-hover:text-black">
            Read Story
            <svg
              className="h-3 w-3 transition-transform duration-300 group-hover:translate-x-0.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 5l7 7-7 7"
              />
            </svg>
          </span>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main Component
// ---------------------------------------------------------------------------

export default function AchievementsClient({
  achievements: propAchievements = [],
  participations: propParticipations = [],
  settings = {},
}) {
  // ── Tab state ───────────────────────────────────────────────────────────
  const [activeTab, setActiveTab] = useState('achievements');

  // ── Search state ────────────────────────────────────────────────────────
  const [searchQuery, setSearchQuery] = useState('');

  // ── Achievement state ────────────────────────────────────────────────────
  const [activeFilter, setActiveFilter] = useState('All');
  const [achPage, setAchPage] = useState(1);
  const [achYearFilter, setAchYearFilter] = useState('All');
  const [achTypeFilter, setAchTypeFilter] = useState('All'); // 'All' | 'Team' | 'Individual'
  const [achResultFilter, setAchResultFilter] = useState('All'); // 'All' | 'Medalist' | 'Finalist' | 'Qualified' | 'Participant'

  // ── Participation state ──────────────────────────────────────────────────
  const [participCatFilter, setParticipatCatFilter] = useState('All');
  const [participYearFilter, setParticipatYearFilter] = useState('All');
  const [participPage, setParticipatPage] = useState(1);

  // ── Leaderboard state ────────────────────────────────────────────────────
  const [leaderboardYearFilter, setLeaderboardYearFilter] = useState('All');
  const [leaderboardCatFilter, setLeaderboardCatFilter] = useState('All');
  const [leaderboardPage, setLeaderboardPage] = useState(1);

  // ── Modal state ──────────────────────────────────────────────────────────
  const [selectedAchievement, setSelectedAchievement] = useState(null);
  const [selectedParticipation, setSelectedParticipation] = useState(null);

  // ── Deep link: ?achievement=<id> auto-opens that achievement's detail modal ──
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const achievementId = searchParams.get('achievement');
    if (!achievementId) return;
    const match = achievements.find((a) => a.id === achievementId);
    if (match) {
      setSelectedAchievement(match);
    }
    // Always strip the `achievement` param — whether or not a match was found —
    // so a stale/mismatched id (e.g. the homepage's 5-minute cache pointing
    // at an achievement that was just edited/unfeatured) never leaves a
    // dead link sitting in the URL with no visible effect. Other params
    // (e.g. UTM tracking) are preserved.
    const params = new URLSearchParams(searchParams);
    params.delete('achievement');
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, {
      scroll: false,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Scroll refs & callbacks ──────────────────────────────────────────────
  const gridRef = useRef(null);
  const leaderboardRef = useRef(null);

  const scrollToGrid = useCallback(() => {
    gridRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const changeLeaderboardPage = useCallback((p) => {
    setLeaderboardPage(p);
    setTimeout(() => {
      leaderboardRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }, 50);
  }, []);

  const changeAchPage = useCallback(
    (p) => {
      setAchPage(p);
      setTimeout(() => scrollToGrid(), 50);
    },
    [scrollToGrid]
  );

  const changeParticipPage = useCallback(
    (p) => {
      setParticipatPage(p);
      setTimeout(() => scrollToGrid(), 50);
    },
    [scrollToGrid]
  );

  // ── Data ─────────────────────────────────────────────────────────────────
  const achievements = propAchievements;

  // ── Leaderboard Calculations ─────────────────────────────────────────────
  const contestTotals = useMemo(() => {
    const totals = {};
    propParticipations.forEach((p) => {
      if (p.result) {
        const cleaned = p.result.replace(/\*/g, '');
        const outOfMatch = cleaned.match(/(\d+)\s+out\s+of\s+(\d+)/i);
        if (outOfMatch) {
          const total = parseInt(outOfMatch[2], 10);
          if (
            total &&
            (!totals[p.contest_name] || total > totals[p.contest_name])
          ) {
            totals[p.contest_name] = total;
          }
        }
      }
    });
    return totals;
  }, [propParticipations]);

  const leaderboardCategories = useMemo(() => {
    const teamCats = propParticipations
      .filter((p) => p.is_team && p.team_name)
      .map((p) => p.category)
      .filter(Boolean);
    const uniqueCats = [...new Set(teamCats)].sort();
    return ['All', ...uniqueCats];
  }, [propParticipations]);

  const leaderboardYears = useMemo(() => {
    const teamYears = propParticipations
      .filter((p) => p.is_team && p.team_name)
      .map((p) => p.year)
      .filter(Boolean);
    const uniqueYears = [...new Set(teamYears)].sort((a, b) => b - a);
    return ['All', ...uniqueYears.map(String)];
  }, [propParticipations]);

  const leaderboardEntries = useMemo(() => {
    const entries = [];
    propParticipations.forEach((p) => {
      if (!p.is_team || !p.team_name) return;

      const parsed = parseResultRankTotal(
        p.result,
        p.contest_name,
        contestTotals
      );
      if (!parsed) return;

      // Only show entries that have a parsed numerical rank (e.g. 1st, 2nd, 3rd, or X out of Y) and exclude those marked as "Participated"
      if (
        parsed.rank === null ||
        !p.result ||
        p.result.toLowerCase().includes('participat')
      )
        return;

      // Filter by Year and Category
      if (
        leaderboardYearFilter !== 'All' &&
        String(p.year) !== leaderboardYearFilter
      )
        return;
      if (leaderboardCatFilter !== 'All' && p.category !== leaderboardCatFilter)
        return;

      entries.push({
        ...p,
        rank: parsed.rank,
        total: parsed.total,
        topPercentage: parsed.topPercentage,
        percentile: parsed.percentile,
        hasRealTotal: parsed.hasRealTotal,
      });
    });

    return entries.sort((a, b) => {
      // Entries with a real percentile always outrank rank-only entries,
      // since we can't compare a computed percentile to an unknown one.
      if (a.hasRealTotal !== b.hasRealTotal) {
        return a.hasRealTotal ? -1 : 1;
      }
      if (a.hasRealTotal && b.hasRealTotal && b.percentile !== a.percentile) {
        return b.percentile - a.percentile;
      }
      if (a.rank !== null && b.rank !== null) {
        if (a.rank !== b.rank) {
          return a.rank - b.rank;
        }
      } else if (a.rank !== null) {
        return -1;
      } else if (b.rank !== null) {
        return 1;
      }
      return b.year - a.year;
    });
  }, [
    propParticipations,
    contestTotals,
    leaderboardYearFilter,
    leaderboardCatFilter,
  ]);

  const LEADERBOARD_PAGE_SIZE = 10;

  const leaderboardTotalPages = Math.ceil(
    leaderboardEntries.length / LEADERBOARD_PAGE_SIZE
  );
  const leaderboardCurrentPage = Math.min(
    leaderboardPage,
    leaderboardTotalPages || 1
  );

  const paginatedLeaderboardEntries = useMemo(() => {
    return leaderboardEntries.slice(
      (leaderboardCurrentPage - 1) * LEADERBOARD_PAGE_SIZE,
      leaderboardCurrentPage * LEADERBOARD_PAGE_SIZE
    );
  }, [leaderboardEntries, leaderboardCurrentPage]);

  // Featured achievements (for the carousel)
  const featuredAchievements = useMemo(
    () => propAchievements.filter((a) => a.is_featured),
    [propAchievements]
  );

  // Dynamic year list derived from achievement data
  const achievementYears = useMemo(() => {
    const years = [
      ...new Set(propAchievements.map((a) => a.year).filter(Boolean)),
    ].sort((a, b) => b - a);
    return ['All', ...years.map(String)];
  }, [propAchievements]);

  // Build dynamic category list
  const categorySet = new Set(
    propAchievements.flatMap((a) =>
      a.category
        ? a.category
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        : []
    )
  );
  const knownCategoryOrder = Object.keys(CATEGORY_ICONS).filter(
    (name) => name !== 'All'
  );
  const categories = [
    { name: 'All', icon: CATEGORY_ICONS.All },
    // Known categories present in the data, in registry order
    ...knownCategoryOrder
      .filter((name) => categorySet.has(name))
      .map((name) => ({ name, icon: CATEGORY_ICONS[name] })),
    // Any other categories found in the data
    ...[...categorySet]
      .filter((name) => !knownCategoryOrder.includes(name))
      .sort()
      .map((name) => ({ name, icon: DEFAULT_CATEGORY_ICON })),
  ];

  // Filtered achievements — applies all filters + search
  const filteredAchievements = useMemo(() => {
    let rows = [...achievements];
    // Search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      rows = rows.filter((a) =>
        [
          a.title,
          a.contest_name,
          a.team_name,
          blocksToPlainText(a.experience_blocks) || a.description,
          ...(Array.isArray(a.participants) ? a.participants : []),
        ]
          .filter(Boolean)
          .some((s) => String(s).toLowerCase().includes(q))
      );
    }
    if (activeFilter !== 'All')
      rows = rows.filter((a) =>
        a.category
          ?.split(',')
          .map((s) => s.trim())
          .includes(activeFilter)
      );
    if (achYearFilter !== 'All')
      rows = rows.filter((a) => String(a.year) === achYearFilter);
    if (achTypeFilter === 'Team') rows = rows.filter((a) => a.is_team);
    else if (achTypeFilter === 'Individual')
      rows = rows.filter((a) => !a.is_team);
    if (achResultFilter !== 'All')
      rows = rows.filter((a) => getResultTier(a.result) === achResultFilter);
    return rows;
  }, [
    achievements,
    searchQuery,
    activeFilter,
    achYearFilter,
    achTypeFilter,
    achResultFilter,
  ]);

  // Achievement pagination
  const achTotalPages = Math.ceil(
    filteredAchievements.length / ACHIEVEMENT_PAGE_SIZE
  );
  const achCurrentPage = Math.min(achPage, achTotalPages || 1);
  const paginatedAchievements = filteredAchievements.slice(
    (achCurrentPage - 1) * ACHIEVEMENT_PAGE_SIZE,
    achCurrentPage * ACHIEVEMENT_PAGE_SIZE
  );

  // ── Participation data ───────────────────────────────────────────────────
  const participationCategories = useMemo(() => {
    const cats = [
      ...new Set(propParticipations.map((p) => p.category).filter(Boolean)),
    ].sort();
    return ['All', ...cats];
  }, [propParticipations]);

  const participationYears = useMemo(() => {
    const years = [
      ...new Set(propParticipations.map((p) => p.year).filter(Boolean)),
    ].sort((a, b) => b - a);
    return ['All', ...years.map(String)];
  }, [propParticipations]);

  const filteredParticipations = useMemo(() => {
    let rows = [...propParticipations];
    // Search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      rows = rows.filter((r) =>
        [
          r.contest_name,
          r.team_name,
          r.category,
          r.notes,
          ...(r.team_members ?? []).map((m) => m.name),
        ]
          .filter(Boolean)
          .some((s) => String(s).toLowerCase().includes(q))
      );
    }
    if (participCatFilter !== 'All')
      rows = rows.filter((r) => r.category === participCatFilter);
    if (participYearFilter !== 'All')
      rows = rows.filter((r) => String(r.year) === participYearFilter);
    return rows;
  }, [propParticipations, searchQuery, participCatFilter, participYearFilter]);

  // ── Participation pagination ─────────────────────────────────────────────
  const participTotalPages = Math.ceil(
    filteredParticipations.length / PARTICIPATION_PAGE_SIZE
  );
  const participCurrentPage = Math.min(participPage, participTotalPages || 1);
  const paginatedParticipations = filteredParticipations.slice(
    (participCurrentPage - 1) * PARTICIPATION_PAGE_SIZE,
    participCurrentPage * PARTICIPATION_PAGE_SIZE
  );

  // ── Reset helpers ────────────────────────────────────────────────────────
  const hasActiveParticipationFilters =
    participCatFilter !== 'All' || participYearFilter !== 'All';

  function resetParticipationFilters() {
    setParticipatCatFilter('All');
    setParticipatYearFilter('All');
    setParticipatPage(1);
  }

  const hasActiveAchievementFilters =
    activeFilter !== 'All' ||
    achYearFilter !== 'All' ||
    achTypeFilter !== 'All' ||
    achResultFilter !== 'All';

  function resetAchievementFilters() {
    setActiveFilter('All');
    setAchYearFilter('All');
    setAchTypeFilter('All');
    setAchResultFilter('All');
    setAchPage(1);
  }

  const medalistCount = propAchievements.filter(
    (a) => getResultTier(a.result) === 'Medalist'
  ).length;
  const yearsActive = Math.max(
    achievementYears.length - 1,
    participationYears.length - 1
  );

  return (
    <main className="relative min-h-screen overflow-x-clip bg-[#05060B] text-white">
      {/* ══════════════════════ HERO ══════════════════════ */}
      <section className="relative isolate flex min-h-[75vh] items-center overflow-hidden px-4 pt-24 pb-16 sm:min-h-[80vh] sm:px-6 sm:pt-28 sm:pb-20 lg:px-8">
        <HeroAmbient />

        <motion.div
          variants={stagger}
          initial="hidden"
          animate="visible"
          className="mx-auto w-full max-w-7xl"
        >
          <div className="max-w-2xl space-y-6 sm:max-w-3xl sm:space-y-8">
            {/* Eyebrow */}
            <motion.div variants={fadeUp} className="flex items-center gap-3">
              <span className="pulse-dot bg-neon-lime inline-block h-1.5 w-1.5 rounded-full" />
              <span className="font-mono text-[10px] tracking-[0.3em] text-zinc-400 uppercase sm:text-[11px]">
                {settings?.achievements_page_badge || 'Achievements · NEUPC'}
              </span>
            </motion.div>

            {/* Headline */}
            <motion.h1
              variants={fadeUp}
              className="kinetic-headline font-heading text-[clamp(2.8rem,11vw,7rem)] leading-none font-black text-white uppercase select-none"
            >
              {(() => {
                const title =
                  settings?.achievements_page_title || 'Hall of Achievements';
                if (title.includes(' ')) {
                  return (
                    <>
                      {title.split(' ').slice(0, -1).join(' ')}
                      <br />
                      <span className="neon-text">
                        {title.split(' ').slice(-1)[0]}
                      </span>
                    </>
                  );
                }
                return <span className="neon-text">{title}</span>;
              })()}
            </motion.h1>

            {/* Description */}
            <motion.p
              variants={fadeUp}
              className="max-w-lg text-sm leading-relaxed text-zinc-400 sm:max-w-xl sm:text-base lg:text-lg"
            >
              {settings?.achievements_page_description ||
                'Every trophy, ranking, and milestone earned by NEUPC members — a record of excellence in competitive programming.'}
            </motion.p>

            {/* Status pill */}
            <motion.div
              variants={fadeUp}
              className="border-neon-lime/20 bg-neon-lime/8 text-neon-lime inline-flex items-center gap-2.5 rounded-full border px-4 py-2 font-mono text-[10px] tracking-[0.18em] uppercase sm:px-5 sm:py-2.5 sm:text-[11px]"
            >
              <span className="pulse-dot bg-neon-lime h-1.5 w-1.5 rounded-full" />
              {propAchievements.length > 0
                ? `${propAchievements.length} Achievements on Record`
                : 'Building our legacy'}
            </motion.div>

            {/* Stats row */}
            <motion.div
              variants={fadeUp}
              className="border-t border-white/8 pt-6 sm:pt-8"
            >
              <div className="grid grid-cols-2 gap-y-5 sm:grid-cols-4 sm:gap-y-0 sm:divide-x sm:divide-white/8">
                <div className="sm:pr-6 lg:pr-8">
                  <StatTile
                    value={
                      <>
                        <AnimatedCounter value={propAchievements.length} />+
                      </>
                    }
                    label="Achievements"
                    mobileLabel="Total"
                  />
                </div>
                <div className="sm:px-6 lg:px-8">
                  <StatTile
                    value={
                      <>
                        <AnimatedCounter value={medalistCount} />+
                      </>
                    }
                    label="Medalists"
                    mobileLabel="Medals"
                    accent
                  />
                </div>
                <div className="sm:px-6 lg:px-8">
                  <StatTile
                    value={
                      <>
                        <AnimatedCounter value={propParticipations.length} />+
                      </>
                    }
                    label="Participations"
                    mobileLabel="Events"
                  />
                </div>
                <div className="sm:pl-6 lg:pl-8">
                  <StatTile
                    value={
                      <>
                        <AnimatedCounter value={yearsActive} />+
                      </>
                    }
                    label="Years Active"
                    mobileLabel="Years"
                  />
                </div>
              </div>
            </motion.div>
          </div>
        </motion.div>

        <ScrollCue />
      </section>

      {/* ══════════════════════ FEATURED CAROUSEL ══════════════════════ */}
      {featuredAchievements.length > 0 && (
        <section className="bg-[#05060B] px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <SectionHeading
              tag="Recognition / 001"
              title="Featured"
              accent="Victory"
              onMount
            />
            <FeaturedAchievementsCarousel
              items={featuredAchievements}
              onSelect={setSelectedAchievement}
            />
          </div>
        </section>
      )}

      {/* ══════════════════════ UNIFIED TROPHY CASE ══════════════════════ */}
      <section
        id="achievements"
        ref={gridRef}
        className="bg-[#05060B] px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
        style={{ scrollMarginTop: '80px' }}
      >
        <div className="mx-auto max-w-7xl space-y-10 sm:space-y-12">
          <SectionHeading
            tag="Operations Log / 002"
            title="The"
            accent="Archive"
          />

          {/* Search + Tab + Filters */}
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={viewport}
            className="glass-panel relative z-20 space-y-3 rounded-2xl p-3 sm:p-4"
          >
            {/* Search bar + Tab toggle row */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              {/* Search */}
              <div className="relative flex-1">
                <SearchIcon className="absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setAchPage(1);
                    setParticipatPage(1);
                  }}
                  placeholder={
                    activeTab === 'achievements'
                      ? 'Search achievements, contests, teams...'
                      : 'Search contests, teams, categories...'
                  }
                  className="focus:border-neon-lime/30 w-full rounded-xl border border-white/8 bg-white/3 py-2 pr-3 pl-9 font-mono text-[11px] text-zinc-300 transition-all placeholder:text-zinc-600 focus:outline-none"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute top-1/2 right-1 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-zinc-500 transition-colors hover:text-zinc-300"
                  >
                    <svg
                      className="h-3.5 w-3.5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2.5}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </button>
                )}
              </div>

              {/* Tab toggle */}
              {propParticipations.length > 0 && (
                <div className="flex items-center gap-0.5 rounded-xl border border-white/8 bg-white/2 p-0.5 sm:w-auto sm:shrink-0">
                  {[
                    {
                      key: 'achievements',
                      label: '🏆 Achievements',
                      count: propAchievements.length,
                    },
                    {
                      key: 'participations',
                      label: '📋 Participations',
                      count: propParticipations.length,
                    },
                  ].map(({ key, label, count }) => (
                    <button
                      key={key}
                      onClick={() => setActiveTab(key)}
                      className={cn(
                        'inline-flex min-w-0 flex-1 items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 font-mono text-[9px] font-bold tracking-wider uppercase transition-all sm:flex-none sm:px-3 sm:text-[10px]',
                        activeTab === key
                          ? 'bg-neon-lime/15 text-neon-lime shadow-sm'
                          : 'text-zinc-500 hover:text-zinc-300'
                      )}
                    >
                      <span className="truncate">{label}</span>
                      <span
                        className={cn(
                          'shrink-0 rounded-full px-1.5 py-0.5 text-[8px] tabular-nums',
                          activeTab === key
                            ? 'bg-neon-lime/20 text-neon-lime'
                            : 'bg-white/5 text-zinc-600'
                        )}
                      >
                        {count}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Conditional filter row */}
            {activeTab === 'achievements' ? (
              <div className="flex flex-wrap items-center gap-2 border-t border-white/6 pt-3">
                {/* Category pills */}
                <div className="-mx-1 flex flex-1 gap-1.5 overflow-x-auto px-1 pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  {categories.map((category) => {
                    const isActive = activeFilter === category.name;
                    return (
                      <button
                        key={category.name}
                        onClick={() => {
                          setActiveFilter(category.name);
                          setAchPage(1);
                        }}
                        className={cn(
                          'inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-full px-3 py-1 font-mono text-[10px] font-bold tracking-wider uppercase transition-all',
                          isActive
                            ? 'bg-neon-lime text-black shadow-[0_0_16px_-4px_rgba(182,243,107,0.5)]'
                            : 'hover:border-neon-lime/30 hover:text-neon-lime border border-white/10 text-zinc-500'
                        )}
                      >
                        <span>{category.icon}</span>
                        <span>{category.name}</span>
                      </button>
                    );
                  })}
                </div>
                {/* Compact dropdowns */}
                <div className="flex items-center gap-2">
                  {achievementYears.length > 2 && (
                    <FilterSelect
                      value={achYearFilter}
                      onChange={(v) => {
                        setAchYearFilter(v);
                        setAchPage(1);
                      }}
                      options={achievementYears}
                      label="Year"
                    />
                  )}
                  <FilterSelect
                    value={achTypeFilter}
                    onChange={(v) => {
                      setAchTypeFilter(v);
                      setAchPage(1);
                    }}
                    options={['All', 'Team', 'Individual']}
                    label="Type"
                  />
                  <FilterSelect
                    value={achResultFilter}
                    onChange={(v) => {
                      setAchResultFilter(v);
                      setAchPage(1);
                    }}
                    options={[
                      'All',
                      'Medalist',
                      'Finalist',
                      'Qualified',
                      'Participant',
                    ]}
                    label="Result"
                  />
                  {hasActiveAchievementFilters && (
                    <button
                      onClick={resetAchievementFilters}
                      aria-label="Clear filters"
                      title="Clear filters"
                      className="text-neon-lime hover:bg-neon-lime/10 flex h-11 w-11 items-center justify-center rounded-lg transition-colors"
                    >
                      <svg
                        className="h-3.5 w-3.5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2.5}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M6 18L18 6M6 6l12 12"
                        />
                      </svg>
                    </button>
                  )}
                  <span className="font-mono text-[10px] text-zinc-600 tabular-nums">
                    <span className="text-neon-lime font-bold">
                      {filteredAchievements.length}
                    </span>{' '}
                    result{filteredAchievements.length !== 1 ? 's' : ''}
                  </span>
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-2 border-t border-white/6 pt-3">
                {/* Category pills */}
                <div className="-mx-1 flex flex-1 gap-1.5 overflow-x-auto px-1 pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  {participationCategories.map((cat) => {
                    const isActive = participCatFilter === cat;
                    const emoji =
                      cat !== 'All'
                        ? (PARTICIPATION_CATEGORY_EMOJI[cat] ?? '🎯')
                        : '✦';
                    return (
                      <button
                        key={cat}
                        onClick={() => {
                          setParticipatCatFilter(cat);
                          setParticipatPage(1);
                        }}
                        className={cn(
                          'inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-full px-3 py-1 font-mono text-[10px] font-bold tracking-wider uppercase transition-all',
                          isActive
                            ? 'bg-neon-lime text-black shadow-[0_0_16px_-4px_rgba(182,243,107,0.5)]'
                            : 'hover:border-neon-lime/30 hover:text-neon-lime border border-white/10 text-zinc-500'
                        )}
                      >
                        <span>{emoji}</span>
                        <span>{cat}</span>
                      </button>
                    );
                  })}
                </div>
                <div className="flex items-center gap-2">
                  {participationYears.length > 2 && (
                    <FilterSelect
                      value={participYearFilter}
                      onChange={(v) => {
                        setParticipatYearFilter(v);
                        setParticipatPage(1);
                      }}
                      options={participationYears}
                      label="Year"
                    />
                  )}
                  {hasActiveParticipationFilters && (
                    <button
                      onClick={resetParticipationFilters}
                      aria-label="Clear filters"
                      title="Clear filters"
                      className="text-neon-lime hover:bg-neon-lime/10 flex h-11 w-11 items-center justify-center rounded-lg transition-colors"
                    >
                      <svg
                        className="h-3.5 w-3.5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2.5}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M6 18L18 6M6 6l12 12"
                        />
                      </svg>
                    </button>
                  )}
                  <span className="font-mono text-[10px] text-zinc-600 tabular-nums">
                    <span className="text-neon-lime font-bold">
                      {filteredParticipations.length}
                    </span>{' '}
                    record{filteredParticipations.length !== 1 ? 's' : ''}
                  </span>
                </div>
              </div>
            )}
          </motion.div>

          {/* Conditional Grid */}
          {activeTab === 'achievements' ? (
            filteredAchievements.length === 0 ? (
              <EmptyState
                icon="🔍"
                title="No Achievements Found"
                description="Try different filters or clear your selection"
                onClear={
                  hasActiveAchievementFilters
                    ? resetAchievementFilters
                    : undefined
                }
              />
            ) : (
              <>
                <motion.div
                  key={`ach-${activeFilter}-${achYearFilter}-${achTypeFilter}-${achResultFilter}-${achCurrentPage}-${searchQuery}`}
                  variants={stagger}
                  initial="hidden"
                  animate="visible"
                  className="grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-7 lg:grid-cols-3"
                >
                  {paginatedAchievements.map((achievement) => (
                    <motion.div
                      key={achievement.id}
                      variants={cardReveal}
                      className="h-full"
                    >
                      <AchievementCard
                        achievement={achievement}
                        onClick={() => setSelectedAchievement(achievement)}
                      />
                    </motion.div>
                  ))}
                </motion.div>
                <InlinePagination
                  currentPage={achCurrentPage}
                  totalPages={achTotalPages}
                  total={filteredAchievements.length}
                  perPage={ACHIEVEMENT_PAGE_SIZE}
                  onPageChange={changeAchPage}
                  itemLabel="achievement"
                />
              </>
            )
          ) : filteredParticipations.length === 0 ? (
            <EmptyState
              icon="🔍"
              title="No Records Found"
              description="Try different filters or clear your selection"
              onClear={
                hasActiveParticipationFilters
                  ? resetParticipationFilters
                  : undefined
              }
            />
          ) : (
            <>
              <motion.div
                key={`part-${participCatFilter}-${participYearFilter}-${participCurrentPage}-${searchQuery}`}
                variants={stagger}
                initial="hidden"
                animate="visible"
                className="grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-7 lg:grid-cols-3"
              >
                {paginatedParticipations.map((record) => (
                  <motion.div
                    key={record.id}
                    variants={cardReveal}
                    className="h-full"
                  >
                    <ParticipationRecordCard
                      record={record}
                      onClick={() => setSelectedParticipation(record)}
                    />
                  </motion.div>
                ))}
              </motion.div>
              <InlinePagination
                currentPage={participCurrentPage}
                totalPages={participTotalPages}
                total={filteredParticipations.length}
                perPage={PARTICIPATION_PAGE_SIZE}
                onPageChange={changeParticipPage}
                itemLabel="record"
              />
            </>
          )}
        </div>
      </section>

      {/* ══════════════════════ TEAM LEADERBOARD ══════════════════════ */}
      <section
        ref={leaderboardRef}
        className="bg-[#05060B] px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
        style={{ scrollMarginTop: '80px' }}
      >
        <div className="mx-auto max-w-7xl space-y-10 sm:space-y-12">
          <SectionHeading
            tag="Performance Index / 003"
            title="Top"
            accent="Performances"
          />

          {/* Leaderboard Panel */}
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={viewport}
            className="glass-panel space-y-6 rounded-2xl p-4 sm:p-6"
          >
            {/* Header / Filters row */}
            <div className="relative z-20 flex flex-wrap items-center justify-between gap-4 border-b border-white/5 pb-4">
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-mono text-[9px] font-bold tracking-widest text-zinc-500 uppercase">
                  Filters:
                </span>
                <FilterSelect
                  value={leaderboardYearFilter}
                  onChange={(v) => {
                    setLeaderboardYearFilter(v);
                    setLeaderboardPage(1);
                  }}
                  options={leaderboardYears}
                  label="Filter by Year"
                />
                <FilterSelect
                  value={leaderboardCatFilter}
                  onChange={(v) => {
                    setLeaderboardCatFilter(v);
                    setLeaderboardPage(1);
                  }}
                  options={leaderboardCategories}
                  label="Filter by Category"
                />
              </div>
              <span className="font-mono text-[9px] font-bold tracking-widest text-zinc-500 uppercase">
                {leaderboardEntries.length} Record
                {leaderboardEntries.length !== 1 ? 's' : ''} on Leaderboard
              </span>
            </div>

            {/* Rows list — self-animating + re-keyed per page (mirrors the
                Archive grid) so paginated rows always render, never blank */}
            <motion.div
              key={`lb-${leaderboardYearFilter}-${leaderboardCatFilter}-${leaderboardCurrentPage}`}
              variants={stagger}
              initial="hidden"
              animate="visible"
              className="space-y-4"
            >
              {paginatedLeaderboardEntries.length > 0 ? (
                paginatedLeaderboardEntries.map((entry, index) => {
                  const absoluteIndex =
                    (leaderboardCurrentPage - 1) * LEADERBOARD_PAGE_SIZE +
                    index;
                  return (
                    <motion.div
                      key={entry.id}
                      variants={cardReveal}
                      className="group/row relative flex flex-col gap-4 rounded-xl border border-white/5 bg-white/[0.01] p-4 transition-all duration-300 hover:border-white/10 hover:bg-white/[0.02] md:flex-row md:items-center md:justify-between md:gap-6"
                    >
                      {/* Left: Rank + Rank Bar + Team & Contest Info */}
                      <div className="flex min-w-0 flex-1 items-center gap-4">
                        {/* Leaderboard Rank */}
                        <div className="font-heading flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/5 bg-white/3 text-lg font-black select-none">
                          {(() => {
                            if (absoluteIndex === 0)
                              return (
                                <span className="text-xl" title="1st Place">
                                  🥇
                                </span>
                              );
                            if (absoluteIndex === 1)
                              return (
                                <span className="text-xl" title="2nd Place">
                                  🥈
                                </span>
                              );
                            if (absoluteIndex === 2)
                              return (
                                <span className="text-xl" title="3rd Place">
                                  🥉
                                </span>
                              );
                            return (
                              <span className="font-mono text-sm text-zinc-500">
                                #{absoluteIndex + 1}
                              </span>
                            );
                          })()}
                        </div>

                        {/* Rank progress bar — only when we have a real field size to compute it from */}
                        {entry.hasRealTotal && (
                          <LeaderboardRankProgressBar
                            topPercentage={entry.topPercentage}
                          />
                        )}

                        {/* Info */}
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <h4 className="font-heading group-hover/row:text-neon-lime text-base font-black text-white transition-colors">
                              {entry.team_name}
                            </h4>
                            <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-[9px] font-bold tracking-widest text-zinc-400 uppercase">
                              {entry.category}
                            </span>
                            <span className="font-mono text-[10px] text-zinc-500">
                              {entry.year}
                            </span>
                          </div>

                          <p className="mt-1 truncate font-mono text-[10px] tracking-wider text-zinc-400 uppercase">
                            {entry.contest_url ? (
                              <a
                                href={entry.contest_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="hover:text-neon-lime inline-flex items-center gap-1 hover:underline"
                              >
                                {entry.contest_name}
                                <svg
                                  className="inline h-3 w-3"
                                  fill="none"
                                  viewBox="0 0 24 24"
                                  stroke="currentColor"
                                  strokeWidth={2}
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                                  />
                                </svg>
                              </a>
                            ) : (
                              entry.contest_name
                            )}
                          </p>
                        </div>
                      </div>

                      {/* Right: Team Members + Result Percentile */}
                      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/5 pt-3 md:justify-end md:gap-8 md:border-t-0 md:pt-0">
                        {/* Team members */}
                        {Array.isArray(entry.team_members) &&
                          entry.team_members.length > 0 && (
                            <div className="flex flex-col gap-1 md:items-end">
                              <span className="font-mono text-[8px] tracking-[0.2em] text-zinc-500 uppercase">
                                Team Members
                              </span>
                              <div className="flex flex-wrap gap-1.5 md:justify-end">
                                {entry.team_members.map((member, idx) => (
                                  <span
                                    key={idx}
                                    className="rounded-lg border border-white/5 bg-white/5 px-2 py-0.5 font-mono text-[9px] text-zinc-300"
                                  >
                                    {member.name}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}

                        {/* Rank Percentile Pill — falls back to the raw result when the
                            contest's field size isn't known, rather than showing a
                            fabricated percentage */}
                        <div className="shrink-0 text-right">
                          {entry.hasRealTotal ? (
                            <div className="font-heading text-neon-lime text-lg font-black">
                              Top {entry.topPercentage.toFixed(1)}%
                            </div>
                          ) : (
                            <div className="font-heading text-neon-lime text-lg font-black">
                              Rank #{entry.rank}
                            </div>
                          )}
                          <div className="font-mono text-[9px] tracking-wider text-zinc-500 uppercase">
                            {entry.result}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })
              ) : (
                <div className="flex flex-col items-center gap-2 py-10 text-center">
                  <div className="text-2xl">🔍</div>
                  <p className="font-heading text-sm font-bold text-white">
                    No leaderboard records found
                  </p>
                  <p className="font-mono text-[9px] tracking-wider text-zinc-600 uppercase">
                    Try clearing or modifying the filters
                  </p>
                </div>
              )}
            </motion.div>

            {/* Pagination */}
            {leaderboardTotalPages > 1 && (
              <InlinePagination
                currentPage={leaderboardCurrentPage}
                totalPages={leaderboardTotalPages}
                total={leaderboardEntries.length}
                perPage={LEADERBOARD_PAGE_SIZE}
                onPageChange={changeLeaderboardPage}
                itemLabel="team performance"
              />
            )}
          </motion.div>
        </div>
      </section>

      {/* ══════════════════════ CTA ══════════════════════ */}
      <section className="relative overflow-hidden bg-[#05060B] py-20 sm:py-24 lg:py-32">
        <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
          <div className="grid-overlay absolute inset-0 opacity-20" />
          <div className="bg-neon-lime/5 absolute top-1/2 left-1/2 h-[300px] w-full max-w-3xl -translate-x-1/2 -translate-y-1/2 rounded-full blur-[120px] sm:h-[500px] sm:blur-[140px]" />
        </div>
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={viewport}
            className="mx-auto mb-10 max-w-2xl text-center"
          >
            <div className="mb-4 flex items-center justify-center gap-3">
              <span className="bg-neon-lime h-px w-8 sm:w-10" />
              <span className="text-neon-lime font-mono text-[10px] font-bold tracking-[0.4em] uppercase sm:text-[11px]">
                Join Us
              </span>
              <span className="bg-neon-lime h-px w-8 sm:w-10" />
            </div>
          </motion.div>

          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={viewport}
            className="border-neon-lime/20 from-neon-lime/5 to-neon-violet/5 relative overflow-hidden rounded-2xl border bg-linear-to-br via-transparent p-6 sm:rounded-3xl sm:p-10 md:p-14"
          >
            <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-3">
              <div className="md:col-span-2">
                <p className="text-neon-lime mb-2 font-mono text-[10px] font-bold tracking-[0.4em] uppercase sm:mb-3">
                  /// Next cohort
                </p>
                <h3 className="font-heading text-2xl leading-tight font-black text-white uppercase sm:text-3xl md:text-4xl">
                  {settings?.achievements_page_cta_title || (
                    <>
                      Ready to Write Your{' '}
                      <span className="neon-text">Legacy?</span>
                    </>
                  )}
                </h3>
                <p className="mt-3 max-w-xl text-sm leading-relaxed font-light text-zinc-400 sm:mt-4">
                  {settings?.achievements_page_cta_subtitle ||
                    'Join NEUPC and compete alongside the best problem solvers in the country. Applications are open.'}
                </p>
              </div>
              <div className="flex flex-row flex-wrap items-center gap-3 md:flex-col md:items-end md:gap-3">
                <motion.div
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.97 }}
                >
                  <Link
                    href="/account"
                    className="group bg-neon-lime font-heading focus-visible:ring-neon-lime inline-flex items-center gap-2 rounded-full px-6 py-3 text-[10px] font-bold tracking-widest text-black uppercase shadow-[0_0_40px_-10px_rgba(182,243,107,0.6)] transition-shadow hover:shadow-[0_0_60px_-5px_rgba(182,243,107,0.8)] focus-visible:ring-2 focus-visible:outline-none sm:px-8 sm:py-3.5 sm:text-[11px]"
                  >
                    Apply now
                    <span
                      aria-hidden
                      className="transition-transform group-hover:translate-x-1"
                    >
                      →
                    </span>
                  </Link>
                </motion.div>
                <motion.div whileHover={{ x: 2 }}>
                  <Link
                    href="/contact"
                    className="font-mono text-[10px] tracking-[0.3em] text-zinc-500 uppercase underline-offset-4 transition-colors hover:text-white hover:underline focus-visible:outline-none sm:text-[11px]"
                  >
                    Or talk to us →
                  </Link>
                </motion.div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <ScrollToTop />

      <AnimatePresence>
        {selectedAchievement && (
          <AchievementDetailModal
            // Remount per achievement so per-photo state (expanded gallery,
            // scroll position) never leaks from one into the next.
            key={selectedAchievement.id}
            achievement={selectedAchievement}
            onClose={() => setSelectedAchievement(null)}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {selectedParticipation && (
          <ParticipationDetailModal
            record={selectedParticipation}
            onClose={() => setSelectedParticipation(null)}
          />
        )}
      </AnimatePresence>
    </main>
  );
}
