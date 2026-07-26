/**
 * @file Gallery client component
 * @module GalleryClient
 */

'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import dynamic from 'next/dynamic';
import { cn, driveImageUrl } from '@/app/_lib/utils/utils';
import SafeImg from '@/app/_components/ui/SafeImg';
import HeroAmbient from '@/app/_components/ui/HeroAmbient';
import SectionEyebrow from '@/app/_components/ui/SectionEyebrow';
import ScrollCue from '@/app/_components/ui/ScrollCue';
import { useHidePublicHeader } from '@/app/_hooks/useUiEffects';
import {
  pageFadeUp as fadeUp,
  pageStagger as stagger,
  pageCardReveal as cardReveal,
  pageViewport as viewport,
} from '@/app/_components/motion/motion';

const ScrollToTop = dynamic(() => import('@/app/_components/ui/ScrollToTop'), {
  ssr: false,
});

// ─── Constants ────────────────────────────────────────────────────────────────

const CATEGORY_META = {
  Achievement: { label: 'Achievements' },
  Contest: { label: 'Contests' },
  Workshop: { label: 'Workshops' },
  Seminar: { label: 'Seminars' },
  Bootcamp: { label: 'Bootcamps' },
  Hackathon: { label: 'Hackathons' },
  Meetup: { label: 'Meetups' },
  Other: { label: 'Other' },
};

const SORT_OPTIONS = [
  { id: 'newest', label: 'Newest First' },
  { id: 'oldest', label: 'Oldest First' },
  { id: 'a-z', label: 'A → Z' },
  { id: 'z-a', label: 'Z → A' },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function normalizeItem(item) {
  const dateSource = item.date || item.event_date || item.created_at || '';
  return {
    id: item.id,
    title: item.title || item.caption || '',
    category: item.category || 'Other',
    year: dateSource ? new Date(dateSource).getFullYear().toString() : '',
    image:
      item.image ||
      item.image_url ||
      item.url ||
      item.thumbnail ||
      '/images/placeholder.jpg',
    description: item.description || item.caption || '',
    date: dateSource,
  };
}

function fmtDate(dateStr) {
  if (!dateStr) return '';
  try {
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch {
    return '';
  }
}

function fmtShortDate(dateStr) {
  if (!dateStr) return '';
  try {
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
    });
  } catch {
    return '';
  }
}

// ─── Gallery card ─────────────────────────────────────────────────────────────

/**
 * Deterministic span for a mosaic tile.
 *
 * The reference design randomized spans, but random spans reshuffle on every
 * render and shrink important photos by chance. Instead we hash the item id to
 * a stable bucket, weighted ~70/20/10 to match the original's visual rhythm,
 * and always promote featured items to the largest tile.
 */
function spanFor(item, index) {
  // Lead with a large tile, then a small one. `dense` backfills holes using
  // later tiles that fit, so seeding a small tile early gives it material to
  // pack the first rows with instead of leaving a gap.
  if (index === 0) return 3;
  if (index === 1) return 1;
  if (item.featured) return 3;

  const key = String(item.id ?? index);
  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  }
  const bucket = hash % 10;
  if (bucket < 7) return 1;
  if (bucket < 9) return 2;
  return 3;
}

function GalleryCard({ item, onClick, span, priority }) {
  return (
    <motion.div
      variants={cardReveal}
      className={cn('mosaic-tile', span > 1 && `span-${span}`)}
    >
      <button
        type="button"
        onClick={() => onClick(item)}
        aria-label={`View photo: ${item.title || 'Untitled'}`}
        className="group holographic-card focus-visible:ring-neon-lime relative block h-full w-full overflow-hidden rounded-xl text-left focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#05060b] focus-visible:outline-none"
      >
        <SafeImg
          src={driveImageUrl(item.image)}
          alt={item.title || 'Gallery photo'}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          fetchPriority={priority ? 'high' : 'auto'}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04] group-focus-visible:scale-[1.04]"
        />

        {/* Scrim — hidden with the caption so the photo reads clean at rest */}
        <div className="mosaic-scrim absolute inset-0 bg-linear-to-t from-black/85 via-black/25 to-transparent" />

        {/* Year badge — only on larger tiles, small ones get too busy */}
        {item.year && span > 1 && (
          <div className="mosaic-badge absolute top-2.5 right-2.5 rounded-full border border-white/20 bg-black/50 px-2.5 py-0.5 font-mono text-[9px] font-bold tracking-widest text-white backdrop-blur-sm">
            {item.year}
          </div>
        )}

        {/* Caption overlay */}
        <div className="mosaic-caption absolute inset-x-0 bottom-0 flex flex-col gap-1 p-3 sm:p-3.5">
          <span className="text-neon-lime font-mono text-[8px] font-bold tracking-widest uppercase sm:text-[9px]">
            {CATEGORY_META[item.category]?.label || item.category}
          </span>
          <h3
            className={cn(
              'font-heading leading-tight font-black text-white',
              span > 1
                ? 'line-clamp-2 text-sm sm:text-base'
                : 'line-clamp-1 text-xs'
            )}
          >
            {item.title || 'Untitled'}
          </h3>
          {span > 1 && item.date && (
            <span className="font-mono text-[9px] tracking-wider text-zinc-400 uppercase">
              {fmtShortDate(item.date)}
            </span>
          )}
        </div>
      </button>
    </motion.div>
  );
}

// ─── Lightbox nav button ──────────────────────────────────────────────────────

function LightboxNavBtn({ direction, onClick }) {
  const isPrev = direction === 'prev';
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      aria-label={isPrev ? 'Previous photo' : 'Next photo'}
      className={cn(
        'hover:border-neon-lime/50 hover:bg-neon-lime/15 hover:text-neon-lime absolute top-1/2 z-50 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-xl transition-all duration-300 hover:scale-110 sm:h-12 sm:w-12',
        isPrev ? 'left-3 sm:left-4' : 'right-3 sm:right-4'
      )}
    >
      <svg
        className="h-5 w-5"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d={isPrev ? 'M15 19l-7-7 7-7' : 'M9 5l7 7-7 7'}
        />
      </svg>
    </button>
  );
}

// ─── Filter dropdown (styled; shared by category + year) ──────────────────────

function FilterSelect({ options, value, onChange, ariaLabel, minWidth }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    function handler(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const isFiltered = value !== options[0]?.value;
  const current =
    options.find((o) => o.value === value)?.label ?? options[0]?.label ?? '';

  return (
    <div ref={ref} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={ariaLabel}
        aria-expanded={open}
        className={cn(
          'flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 transition-all',
          minWidth,
          isFiltered
            ? 'border-neon-lime/30 bg-neon-lime/8 text-neon-lime'
            : 'border-white/10 bg-white/5 text-zinc-300 hover:border-white/20 hover:text-white'
        )}
      >
        <span className="truncate font-mono text-[10px] tracking-wider uppercase">
          {current}
        </span>
        <svg
          className={cn(
            'h-3.5 w-3.5 shrink-0 transition-transform duration-200',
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
        <div className="absolute top-full right-0 z-50 mt-1.5 max-h-64 min-w-full overflow-y-auto rounded-xl border border-white/10 bg-[#0e1018] shadow-xl shadow-black/50">
          {options.map((o) => {
            const active = value === o.value;
            return (
              <button
                key={o.value}
                type="button"
                onClick={() => {
                  onChange(o.value);
                  setOpen(false);
                }}
                className={cn(
                  'flex w-full items-center justify-between gap-8 px-4 py-2.5 font-mono text-[10px] tracking-wider uppercase transition-colors',
                  active
                    ? 'bg-neon-lime/10 text-neon-lime'
                    : 'text-zinc-400 hover:bg-white/5 hover:text-white'
                )}
              >
                {o.label}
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

// ─── Main component ───────────────────────────────────────────────────────────

export default function GalleryClient({
  galleryItems: propItems = [],
  settings = {},
}) {
  const [search, setSearch] = useState('');
  const [activeFilter, setFilter] = useState('all');
  const [activeYear, setYear] = useState('all');
  const [sortBy, setSort] = useState('newest');
  const [showSort, setShowSort] = useState(false);
  const [lightbox, setLightbox] = useState(null);
  const sortRef = useRef(null);
  const gridRef = useRef(null);
  const touchStartX = useRef(null);

  // Hide the site navbar once the mosaic reaches the top of the viewport, so
  // the edge-to-edge photos get the full screen — same behaviour as the blog
  // and roadmap reading views. Computed in a scroll handler rather than an
  // IntersectionObserver so a single large scroll jump can't skip the
  // threshold crossing. Scroll position is the only source of truth, so
  // scrolling back up restores the navbar with no extra control to sync.
  const [gridAtTop, setGridAtTop] = useState(false);
  useHidePublicHeader(gridAtTop);

  useEffect(() => {
    const onScroll = () => {
      const grid = gridRef.current;
      if (!grid) return;
      setGridAtTop(grid.getBoundingClientRect().top <= 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const galleryItems = useMemo(() => propItems.map(normalizeItem), [propItems]);

  const years = useMemo(
    () =>
      [...new Set(galleryItems.map((i) => i.year).filter(Boolean))].sort(
        (a, b) => b - a
      ),
    [galleryItems]
  );

  const categories = useMemo(
    () => [
      'all',
      ...Object.keys(
        galleryItems.reduce((acc, i) => {
          acc[i.category] = true;
          return acc;
        }, {})
      ).sort(),
    ],
    [galleryItems]
  );

  const categoryCounts = useMemo(
    () =>
      galleryItems.reduce((acc, i) => {
        acc[i.category] = (acc[i.category] || 0) + 1;
        return acc;
      }, {}),
    [galleryItems]
  );

  const filteredItems = useMemo(() => {
    let items = galleryItems;
    if (activeFilter !== 'all')
      items = items.filter((i) => i.category === activeFilter);
    if (activeYear !== 'all')
      items = items.filter((i) => i.year === activeYear);
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      items = items.filter(
        (i) =>
          i.title?.toLowerCase().includes(q) ||
          i.description?.toLowerCase().includes(q) ||
          i.category?.toLowerCase().includes(q)
      );
    }
    return [...items].sort((a, b) => {
      switch (sortBy) {
        case 'oldest':
          return new Date(a.date || 0) - new Date(b.date || 0);
        case 'a-z':
          return (a.title || '').localeCompare(b.title || '');
        case 'z-a':
          return (b.title || '').localeCompare(a.title || '');
        default:
          return new Date(b.date || 0) - new Date(a.date || 0);
      }
    });
  }, [galleryItems, activeFilter, activeYear, search, sortBy]);

  useEffect(() => {
    function handler(e) {
      if (sortRef.current && !sortRef.current.contains(e.target))
        setShowSort(false);
    }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const hasFilters =
    activeFilter !== 'all' || activeYear !== 'all' || search.trim() !== '';
  function clearAll() {
    setSearch('');
    setFilter('all');
    setYear('all');
    setSort('newest');
  }

  const navigate = useCallback(
    (dir) => {
      if (!lightbox) return;
      const idx = filteredItems.findIndex((i) => i.id === lightbox.id);
      const next =
        dir === 'next'
          ? (idx + 1) % filteredItems.length
          : (idx - 1 + filteredItems.length) % filteredItems.length;
      setLightbox(filteredItems[next]);
    },
    [lightbox, filteredItems]
  );

  useEffect(() => {
    document.documentElement.style.overflow = lightbox ? 'hidden' : '';
    document.body.style.overflow = lightbox ? 'hidden' : '';
    return () => {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
    };
  }, [lightbox]);

  useEffect(() => {
    if (!lightbox) return;
    function handler(e) {
      if (e.key === 'Escape') setLightbox(null);
      else if (e.key === 'ArrowRight') navigate('next');
      else if (e.key === 'ArrowLeft') navigate('prev');
    }
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [lightbox, navigate]);

  const heroTitle = settings?.gallery_page_title || 'Visual Chronicles';
  const heroDesc =
    settings?.gallery_page_description ||
    'Capturing innovation, teamwork, and excellence at Netrokona University Programming Club. Every photo tells a story of growth, learning, and community.';
  const liveCount = galleryItems.length;

  // Derived from the real collection, so the strip stays honest as photos are
  // added. `categories` carries a leading 'all' sentinel — drop it before
  // counting. Year span collapses to a single year when that's all there is.
  const heroMeta = useMemo(() => {
    const catCount = Math.max(categories.length - 1, 0);
    const sorted = [...years].sort();
    const span =
      sorted.length > 1
        ? `${sorted[0]}–${sorted[sorted.length - 1]}`
        : (sorted[0] ?? '—');
    return [
      { label: 'Photographs', value: liveCount || '—' },
      { label: 'Categories', value: catCount || '—' },
      { label: 'Spanning', value: span },
    ];
  }, [liveCount, categories, years]);

  const activeFilterCount =
    (search.trim() ? 1 : 0) +
    (activeFilter !== 'all' ? 1 : 0) +
    (activeYear !== 'all' ? 1 : 0) +
    (sortBy !== 'newest' ? 1 : 0);

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#05060B] text-white">
      {/* ── Hero ──────────────────────────────────────────────────────────── */}
      <section className="relative isolate flex min-h-[62vh] items-center overflow-hidden px-4 pt-24 pb-12 sm:min-h-[68vh] sm:px-6 sm:pt-28 sm:pb-16 lg:px-8">
        <HeroAmbient />

        <motion.div
          variants={stagger}
          initial="hidden"
          animate="visible"
          className="mx-auto w-full max-w-7xl"
        >
          <div className="max-w-2xl sm:max-w-3xl">
            {/* Eyebrow */}
            <motion.div variants={fadeUp} className="flex items-center gap-3">
              <span className="pulse-dot bg-neon-lime inline-block h-1.5 w-1.5 rounded-full" />
              <span className="font-mono text-[10px] tracking-[0.3em] text-zinc-400 uppercase sm:text-[11px]">
                {settings?.gallery_page_badge || 'Gallery · NEUPC'}
              </span>
            </motion.div>

            {/* Headline */}
            <motion.h1
              variants={fadeUp}
              className="kinetic-headline font-heading mt-5 text-[clamp(2.5rem,9vw,6rem)] leading-[0.92] font-black tracking-tight text-white uppercase select-none sm:mt-6"
            >
              {heroTitle.includes(' ') ? (
                <>
                  {heroTitle.split(' ').slice(0, -1).join(' ')}
                  <br />
                  <span className="neon-text">
                    {heroTitle.split(' ').slice(-1)[0]}
                  </span>
                </>
              ) : (
                <span className="neon-text">{heroTitle}</span>
              )}
            </motion.h1>

            {/* Description */}
            <motion.p
              variants={fadeUp}
              className="mt-5 max-w-lg text-sm leading-relaxed text-zinc-400 sm:mt-6 sm:max-w-xl sm:text-base"
            >
              {heroDesc}
            </motion.p>

            {/* Metadata strip — archive scale at a glance. Replaces the single
                count pill: same information, plus the span and category
                breadth that tell a visitor what they're about to browse. */}
            <motion.dl
              variants={fadeUp}
              className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4 border-t border-white/8 pt-6 sm:mt-10 sm:gap-x-12"
            >
              {heroMeta.map((m) => (
                <div key={m.label}>
                  <dt className="font-mono text-[9px] tracking-[0.2em] text-zinc-600 uppercase sm:text-[10px]">
                    {m.label}
                  </dt>
                  <dd className="font-heading mt-1.5 text-xl font-black text-white sm:text-2xl">
                    {m.value}
                  </dd>
                </div>
              ))}
            </motion.dl>
          </div>
        </motion.div>

        <ScrollCue />
      </section>

      {/* ── Search & Filter ───────────────────────────────────────────────── */}
      {/* Sticky: with no pagination the grid is long, and the navbar hides once
          the mosaic reaches the top — so the filters have to stay reachable
          on their own. z-index sits below the lightbox (z-50). */}
      <section className="px-4 pb-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            className="glass-panel space-y-3 rounded-2xl p-3 sm:p-4"
          >
            {/* Search + sort + year row */}
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              {/* Search */}
              <div className="relative flex-1">
                <svg
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-600"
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
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search photos…"
                  className="focus:border-neon-lime/30 w-full rounded-xl border border-white/10 bg-white/5 py-2.5 pr-9 pl-9 text-sm text-white transition outline-none placeholder:text-zinc-600 focus:bg-white/8"
                />
                {search && (
                  <button
                    onClick={() => setSearch('')}
                    aria-label="Clear search"
                    className="absolute top-1/2 right-1 flex h-9 w-9 -translate-y-1/2 touch-manipulation items-center justify-center rounded-full text-zinc-500 transition-colors hover:text-white"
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

              {/* Category */}
              {categories.length > 2 && (
                <FilterSelect
                  ariaLabel="Filter by category"
                  minWidth="sm:min-w-44"
                  value={activeFilter}
                  onChange={setFilter}
                  options={categories.map((c) => ({
                    value: c,
                    label:
                      c === 'all'
                        ? 'All Categories'
                        : CATEGORY_META[c]?.label || c,
                  }))}
                />
              )}

              {/* Year */}
              {years.length > 1 && (
                <FilterSelect
                  ariaLabel="Filter by year"
                  value={activeYear}
                  onChange={setYear}
                  options={[
                    { value: 'all', label: 'All Years' },
                    ...years.map((y) => ({ value: y, label: y })),
                  ]}
                />
              )}

              {/* Sort */}
              <div ref={sortRef} className="relative shrink-0">
                <button
                  type="button"
                  onClick={() => setShowSort((v) => !v)}
                  aria-label={`Sort: ${SORT_OPTIONS.find((s) => s.id === sortBy)?.label}`}
                  aria-expanded={showSort}
                  className={cn(
                    'flex items-center gap-2 rounded-xl border px-3 py-2.5 font-mono text-[10px] tracking-wider uppercase transition-all',
                    sortBy !== 'newest'
                      ? 'border-neon-lime/30 bg-neon-lime/8 text-neon-lime'
                      : 'border-white/10 bg-white/5 text-zinc-300 hover:border-white/20 hover:text-white'
                  )}
                >
                  <svg
                    className="h-3.5 w-3.5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M3 7h6M3 12h10M3 17h14"
                    />
                  </svg>
                  <span className="hidden sm:inline">
                    {SORT_OPTIONS.find((s) => s.id === sortBy)?.label}
                  </span>
                  <svg
                    className={cn(
                      'h-3 w-3 transition-transform duration-200',
                      showSort && 'rotate-180'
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
                {showSort && (
                  <div className="absolute top-full right-0 z-30 mt-1.5 w-44 overflow-hidden rounded-xl border border-white/10 bg-[#0e1018] shadow-xl shadow-black/50">
                    {SORT_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setSort(opt.id);
                          setShowSort(false);
                        }}
                        className={cn(
                          'flex w-full items-center justify-between gap-8 px-4 py-2.5 font-mono text-[10px] tracking-wider uppercase transition-colors',
                          sortBy === opt.id
                            ? 'bg-neon-lime/10 text-neon-lime'
                            : 'text-zinc-400 hover:bg-white/5 hover:text-white'
                        )}
                      >
                        {opt.label}
                        {sortBy === opt.id && (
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
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Filter chips */}
            <div className="flex items-center gap-2">
              <div className="scrollbar-none -mx-1 flex flex-1 gap-1.5 overflow-x-auto px-1 pb-0.5">
                {categories.map((cat) => {
                  const active = activeFilter === cat;
                  const label =
                    cat === 'all' ? 'All' : CATEGORY_META[cat]?.label || cat;
                  const count =
                    cat === 'all'
                      ? galleryItems.length
                      : categoryCounts[cat] || 0;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setFilter(cat)}
                      className={cn(
                        'inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 font-mono text-[10px] font-bold tracking-wider uppercase transition-all',
                        active
                          ? 'bg-neon-lime text-black shadow-[0_0_16px_-4px_rgba(182,243,107,0.5)]'
                          : 'hover:border-neon-lime/30 hover:text-neon-lime border border-white/10 text-zinc-500'
                      )}
                    >
                      {label}
                      <span
                        className={cn(
                          'rounded-full px-1.5 py-px text-[9px] tabular-nums',
                          active ? 'bg-black/20' : 'bg-white/10'
                        )}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>

              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={clearAll}
                  className="border-neon-lime/25 bg-neon-lime/8 text-neon-lime hover:bg-neon-lime/15 inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono text-[9px] font-bold tracking-wider uppercase transition-colors"
                >
                  <svg
                    className="h-3 w-3"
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
                  {activeFilterCount}
                </button>
              )}
            </div>

            {/* Result count */}
            <p className="px-1 font-mono text-[10px] tracking-[0.2em] text-zinc-600 uppercase">
              {filteredItems.length} photo
              {filteredItems.length !== 1 ? 's' : ''}
              {hasFilters && (
                <span className="ml-2 text-zinc-700">
                  ·{' '}
                  {[
                    activeFilter !== 'all' &&
                      (CATEGORY_META[activeFilter]?.label || activeFilter),
                    activeYear !== 'all' && activeYear,
                    search.trim() && `"${search.trim()}"`,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </span>
              )}
            </p>
          </motion.div>
        </div>
      </section>

      {/* ── Gallery Grid ──────────────────────────────────────────────────── */}
      <section ref={gridRef} className="py-12 sm:py-16">
        {/* Heading stays inset for readability; the mosaic below goes edge-to-edge. */}
        <div className="mx-auto max-w-550 px-4 sm:px-6 lg:px-8">
          <SectionEyebrow
            tag="Photo Archive"
            title="All Photos"
            right={`${filteredItems.length} photo${filteredItems.length !== 1 ? 's' : ''}`}
          />
        </div>

        <div>
          {filteredItems.length > 0 ? (
            <motion.div
              variants={{
                hidden: {},
                visible: { transition: { staggerChildren: 0.02 } },
              }}
              key={`${activeFilter}-${activeYear}-${sortBy}-${search}`}
              initial="hidden"
              animate="visible"
              className="mosaic"
            >
              {filteredItems.map((item, i) => (
                <GalleryCard
                  key={item.id}
                  item={item}
                  span={spanFor(item, i)}
                  priority={i < 6}
                  onClick={setLightbox}
                />
              ))}
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={viewport}
              className="ph mx-4 flex flex-col items-center gap-3 rounded-2xl py-16 text-center sm:mx-6 sm:py-24 lg:mx-8"
            >
              <div className="text-3xl">📷</div>
              <p className="font-heading text-base font-bold text-white sm:text-lg">
                No photos found
              </p>
              <p className="font-mono text-[10px] tracking-[0.2em] text-zinc-600 uppercase">
                Try different keywords or clear your filters
              </p>
              {hasFilters && (
                <button
                  type="button"
                  onClick={clearAll}
                  className="hover:border-neon-lime/30 hover:text-neon-lime mt-2 rounded-full border border-white/10 px-4 py-2 font-mono text-[10px] tracking-widest text-zinc-500 uppercase transition-colors"
                >
                  Clear filters
                </button>
              )}
            </motion.div>
          )}
        </div>
      </section>

      {/* ── Lightbox ──────────────────────────────────────────────────────── */}
      <AnimatePresence>
        {lightbox && (
          <motion.div
            key="lightbox"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-4 backdrop-blur-md"
            onClick={() => setLightbox(null)}
          >
            {/* Close */}
            <button
              type="button"
              onClick={() => setLightbox(null)}
              aria-label="Close lightbox"
              className="group absolute top-4 right-4 z-50 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-xl transition-all duration-300 hover:scale-110 hover:border-red-500/50 hover:bg-red-500/20 sm:h-12 sm:w-12"
            >
              <svg
                className="h-5 w-5 transition-transform group-hover:rotate-90"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>

            <LightboxNavBtn direction="prev" onClick={() => navigate('prev')} />
            <LightboxNavBtn direction="next" onClick={() => navigate('next')} />

            <motion.div
              key={lightbox.id}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.25 }}
              className="relative max-h-[90vh] w-full max-w-5xl"
              onClick={(e) => e.stopPropagation()}
              onTouchStart={(e) => {
                touchStartX.current = e.touches[0].clientX;
              }}
              onTouchEnd={(e) => {
                if (touchStartX.current === null) return;
                const delta = e.changedTouches[0].clientX - touchStartX.current;
                touchStartX.current = null;
                if (delta > 40) navigate('prev');
                else if (delta < -40) navigate('next');
              }}
            >
              <div className="max-h-[85vh] overflow-y-auto rounded-2xl border border-white/10 bg-[#0c0e16] shadow-2xl">
                {/* Image */}
                <div className="relative aspect-video bg-[#05060B]">
                  <SafeImg
                    src={driveImageUrl(lightbox.image)}
                    alt={lightbox.title || 'Gallery photo'}
                    className="h-full w-full object-contain"
                  />
                </div>

                {/* Meta */}
                <div className="border-t border-white/8 p-5 sm:p-7">
                  <div className="mb-3 flex flex-wrap items-center gap-2">
                    <span className="bg-neon-lime/90 rounded-full px-3 py-0.5 font-mono text-[9px] font-bold tracking-widest text-black uppercase">
                      {CATEGORY_META[lightbox.category]?.label ||
                        lightbox.category}
                    </span>
                    {lightbox.year && (
                      <span className="rounded-full border border-white/15 bg-white/8 px-3 py-0.5 font-mono text-[9px] font-bold tracking-widest text-white">
                        {lightbox.year}
                      </span>
                    )}
                  </div>
                  <h2 className="font-heading mb-2 text-xl leading-tight font-black text-white sm:text-2xl lg:text-3xl">
                    {lightbox.title || 'Untitled'}
                  </h2>
                  {lightbox.description && (
                    <p className="mb-3 line-clamp-3 text-sm leading-relaxed text-zinc-400 sm:text-base">
                      {lightbox.description}
                    </p>
                  )}
                  {lightbox.date && (
                    <p className="font-mono text-[10px] tracking-[0.2em] text-zinc-600 uppercase">
                      {fmtDate(lightbox.date)}
                    </p>
                  )}
                </div>
              </div>

              {/* Keyboard hint — pointless on touch devices */}
              <div className="mt-4 hidden justify-center sm:flex">
                <div className="inline-flex items-center gap-4 rounded-full border border-white/10 bg-white/5 px-5 py-2 backdrop-blur-sm">
                  <span className="flex items-center gap-1.5 font-mono text-[9px] tracking-[0.2em] text-zinc-500 uppercase">
                    <kbd className="rounded border border-white/15 bg-white/8 px-1.5 py-0.5 font-mono text-[9px] text-zinc-400">
                      ←
                    </kbd>
                    <kbd className="rounded border border-white/15 bg-white/8 px-1.5 py-0.5 font-mono text-[9px] text-zinc-400">
                      →
                    </kbd>
                    Navigate
                  </span>
                  <span className="text-white/15">·</span>
                  <span className="flex items-center gap-1.5 font-mono text-[9px] tracking-[0.2em] text-zinc-500 uppercase">
                    <kbd className="rounded border border-white/15 bg-white/8 px-1.5 py-0.5 font-mono text-[9px] text-zinc-400">
                      Esc
                    </kbd>
                    Close
                  </span>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <ScrollToTop />
    </div>
  );
}
