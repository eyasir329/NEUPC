'use client';

/**
 * @file Hero
 * @module Hero
 */

import Link from 'next/link';
import { useEffect, useState, useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import dynamic from 'next/dynamic';

const Hero3DCanvas = dynamic(() => import('./Hero3DCanvas'), { ssr: false });

const heroContainer = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.15, delayChildren: 0.1 } },
};
const heroItem = {
  hidden: { opacity: 0, y: 30, filter: 'blur(8px)' },
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] },
  },
};
const heroStat = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] },
  },
};

const DEFAULTS = {
  department: 'Dept of CSE',
  university: 'Netrokona University',
};

// Shown only when neither live counts nor configured stats are available —
// i.e. the degraded render. Kept deliberately unquantified so the page never
// presents an invented figure as fact.
const DEFAULT_STATS = [
  { value: '—', label: 'Members' },
  { value: '—', label: 'Achievements' },
  { value: '—', label: 'Participations' },
];

/** Live database counts, preferred over hand-maintained settings values. */
function statsFromCounts(counts, labels = {}) {
  if (!counts) return null;
  const rows = [
    { value: counts.members, label: labels.members || 'Members' },
    { value: counts.achievements, label: labels.achievements || 'Achievements' },
    {
      value: counts.participations,
      label: labels.participations || 'Participations',
    },
  ];

  // Every count must be a real number, and at least one must be non-zero —
  // an all-zero result means the reads failed or were blocked, not that the
  // club has nothing. In that case fall through to configured stats.
  const usable =
    rows.every((r) => Number.isFinite(r.value)) &&
    rows.some((r) => r.value > 0);

  return usable ? rows.map((r) => ({ ...r, value: String(r.value) })) : null;
}

function Hero({ data = {}, settings = {}, stats = [], counts = null }) {
  const { department = DEFAULTS.department, university = DEFAULTS.university } =
    data;
  // Live counts win; configured stats are the fallback; the em-dash placeholder
  // is the last resort. See docs Phase 1 FR-17.
  const heroStats =
    statsFromCounts(counts, {
      members: settings?.hero_stat_label_members,
      achievements: settings?.hero_stat_label_achievements,
      participations: settings?.hero_stat_label_participations,
    }) ||
    (stats.length > 0 ? stats.slice(0, 3) : DEFAULT_STATS);
  const [selectedNode, setSelectedNode] = useState(null);
  const [showCanvas, setShowCanvas] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const containerRef = useRef(null);

  // Mount the 3D canvas only on md+ viewports without reduced-motion —
  // the wrapper is display:none on mobile, but without this gate the
  // Three.js chunk still downloads and the render loop runs unseen.
  useEffect(() => {
    const mq = window.matchMedia(
      '(min-width: 768px) and (prefers-reduced-motion: no-preference)'
    );
    const update = () => setShowCanvas(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  // Scroll parallax is decorative; honour reduced-motion for it too.
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduceMotion(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  // Place the detail card beside the clicked node, clamped to the section and
  // kept out of the text column so it never covers the headline.
  const handleNodeClick = (node, pos) => {
    let cardPos = null;
    const rect = containerRef.current?.getBoundingClientRect();
    if (pos && rect) {
      // Card width tracks the responsive classes below (w-64 / md:w-72 / lg:w-80).
      const cardW = rect.width >= 1024 ? 320 : rect.width >= 768 ? 288 : 256;
      const CARD_H = 200;
      const GAP = 40;
      const MARGIN = 16;
      // The text column occupies the left ~max-w-xl of the section; start the
      // card after it so the headline and CTAs stay readable.
      const textSafeX = Math.min(rect.width * 0.52, 640);

      // Prefer the right side of the node; flip to the left if it overflows.
      let x = pos.x + GAP;
      if (x + cardW > rect.width - MARGIN) x = pos.x - GAP - cardW;
      const minX = Math.min(textSafeX, rect.width - cardW - MARGIN);
      x = Math.max(minX, Math.min(x, rect.width - cardW - MARGIN));
      const y = Math.max(
        MARGIN,
        Math.min(pos.y - CARD_H / 2, rect.height - CARD_H - MARGIN)
      );
      cardPos = { x, y };
    }
    setSelectedNode({ ...node, cardPos });
  };

  const { scrollY } = useScroll();
  const yBgRaw = useTransform(scrollY, [0, 1000], [0, 400]);
  const opacityBgRaw = useTransform(scrollY, [0, 600], [1, 0]);
  const yTextRaw = useTransform(scrollY, [0, 1000], [0, 200]);
  const yBg = reduceMotion ? 0 : yBgRaw;
  const opacityBg = reduceMotion ? 1 : opacityBgRaw;
  const yText = reduceMotion ? 0 : yTextRaw;

  // Auto-dismiss the detail card, but pause the timer while the pointer is
  // over it so a reader never loses the description mid-sentence.
  const [cardHovered, setCardHovered] = useState(false);
  useEffect(() => {
    if (!selectedNode || cardHovered) return undefined;

    const timerId = window.setTimeout(() => {
      setSelectedNode(null);
    }, 8000);

    return () => {
      window.clearTimeout(timerId);
    };
  }, [selectedNode, cardHovered]);

  useEffect(() => {
    if (!selectedNode) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setSelectedNode(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedNode]);

  return (
    <section
      ref={containerRef}
      aria-label="Hero"
      className="relative z-0 flex min-h-[100svh] items-center overflow-hidden pt-[calc(var(--header-h,69px)+1.5rem)] pb-16 sm:pt-[calc(var(--header-h,69px)+2rem)]"
    >
      {/* Background accent orbs — z-0 so they actually render on mobile,
          where the 3D canvas layer above is not mounted. */}
      <motion.div
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
        style={{ y: yBg, opacity: opacityBg }}
      >
        <div className="grid-overlay absolute inset-0 opacity-30" />
        <div className="bg-neon-violet/10 absolute -top-40 -left-40 h-125 w-125 rounded-full blur-[140px]" />
        <div className="bg-neon-lime/10 absolute top-1/3 -right-40 h-125 w-125 rounded-full blur-[140px]" />
      </motion.div>

      {/* Mobile-only accent: arc + constellation standing in for the globe. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden md:hidden"
      >
        <div className="hero-arc absolute -right-28 top-1/2 h-80 w-80 -translate-y-1/2 rounded-full" />
        <div className="hero-constellation absolute inset-0" />
      </div>

      {/* ── Full-bleed 3D canvas (hidden on mobile) ─────────── */}
      <div className="absolute inset-0 z-0 hidden md:block">
        {showCanvas && (
          <Hero3DCanvas
            onNodeClick={handleNodeClick}
            nodeOverrides={settings?.hero_roadmap_nodes}
          />
        )}
        {/* Left veil keeps text readable. Held opaque further right on
            narrow (tablet) viewports, where the text column reaches past
            the midpoint and would otherwise sit on the bright wireframe. */}
        <div className="pointer-events-none absolute inset-0 bg-linear-to-r from-[#05060B]/95 from-40% via-[#05060B]/70 via-70% to-transparent lg:from-[#05060B]/90 lg:from-10% lg:via-[#05060B]/50 lg:via-55%" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-linear-to-t from-[#05060B] to-transparent" />
      </div>

      {/* ── Text content — left-aligned overlay ─────────────── */}
      <motion.div
        className="pointer-events-none relative z-10 mx-auto w-full max-w-screen-2xl px-4 sm:px-6 xl:px-8"
        style={{ y: yText }}
      >
        <motion.div
          className="pointer-events-auto flex max-w-xl flex-col items-start gap-5 sm:gap-6 md:gap-8"
          variants={heroContainer}
          initial="hidden"
          animate="visible"
        >
          {/* Eyebrow */}
          <motion.div variants={heroItem} className="flex items-center gap-3 sm:gap-4">
            <span className="pulse-dot bg-neon-lime hidden h-1.5 w-1.5 shrink-0 rounded-full sm:inline-block" />
            {/* Admin-supplied text can be long; cap it at two lines so it
                never pushes the headline down on small screens. */}
            <span className="line-clamp-2 font-mono text-[9px] leading-relaxed font-medium tracking-[0.18em] text-zinc-400 uppercase sm:text-[10px] sm:tracking-[0.3em] md:text-[11px] md:tracking-[0.35em]">
              {settings?.hero_welcome_text || `${department} · ${university}`}
            </span>
          </motion.div>

          {/* Kinetic headline */}
          <motion.h1
            variants={heroItem}
            className="kinetic-headline font-heading text-[clamp(2.15rem,10.5vw,4.5rem)] leading-none font-black wrap-break-word text-white uppercase select-none md:text-[clamp(3.5rem,9vw,8rem)]"
          >
            {settings?.hero_headline_line1 || 'CODE.'}
            <br />
            <span className="text-stroke-lime text-transparent">
              {settings?.hero_headline_line2 || 'COMPETE.'}
            </span>
            <br />
            <span className="neon-text">
              {settings?.hero_headline_line3 || 'CREATE.'}
            </span>
          </motion.h1>

          {/* Subheadline */}
          <motion.p
            variants={heroItem}
            className="max-w-xl font-sans text-base leading-relaxed font-light text-zinc-300 md:text-lg"
          >
            {settings?.hero_description ||
              "Join Netrokona University's premier programming community — compete, build, and grow alongside passionate engineers."}
          </motion.p>

          {/* CTAs */}
          <motion.div
            variants={heroItem}
            className="mt-1 flex w-full flex-col items-stretch gap-3 min-[400px]:flex-row min-[400px]:items-center sm:mt-2 sm:gap-4"
          >
            <motion.div
              className="min-w-0 min-[400px]:flex-none"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
            >
              <Link
                href="/join"
                className="group bg-neon-lime font-heading inline-flex min-h-11 w-full touch-manipulation items-center justify-center gap-2 rounded-full px-6 py-3.5 text-[11px] font-bold tracking-widest whitespace-nowrap text-black uppercase shadow-[0_0_40px_-10px_rgba(182,243,107,0.6)] transition-shadow hover:shadow-[0_0_60px_-5px_rgba(182,243,107,0.8)] min-[400px]:w-auto sm:px-8"
              >
                {settings?.hero_join_label || 'Join the Club'}
                <span
                  aria-hidden
                  className="transition-transform group-hover:translate-x-1"
                >
                  →
                </span>
              </Link>
            </motion.div>
            <motion.div
              className="min-w-0 min-[400px]:flex-none"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
            >
              <Link
                href="/events"
                className="font-heading hover:border-neon-lime/50 inline-flex min-h-11 w-full touch-manipulation items-center justify-center gap-2 rounded-full border border-white/20 px-6 py-3.5 text-[11px] font-bold tracking-widest whitespace-nowrap text-zinc-200 uppercase backdrop-blur-sm transition-all hover:text-white min-[400px]:w-auto sm:px-8"
              >
                {settings?.hero_learn_more_label || 'View Events'}
              </Link>
            </motion.div>
          </motion.div>

          {/* Stats row */}
          <motion.div
            variants={heroItem}
            className="mt-3 flex w-full flex-wrap items-center gap-x-5 gap-y-3 border-t border-white/10 pt-5 sm:mt-6 sm:gap-x-8 sm:pt-8"
          >
            {heroStats.map(({ value, label }, i) => (
              <motion.div
                key={label}
                variants={heroStat}
                custom={i}
                className="flex items-baseline gap-1.5 sm:gap-2"
              >
                <span className="font-heading text-lg font-bold text-white sm:text-xl">
                  {value}
                </span>
                <span className="font-mono text-[9px] tracking-[0.2em] text-zinc-500 uppercase sm:text-[10px] sm:tracking-[0.3em]">
                  {label}
                </span>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
      </motion.div>

      {/* Node detail panel — bottom-right (only visible when canvas is shown) */}
      {selectedNode && (
        <div
          role="dialog"
          aria-label={`${selectedNode.label} track details`}
          onMouseEnter={() => setCardHovered(true)}
          onMouseLeave={() => setCardHovered(false)}
          className={`absolute z-20 hidden w-64 rounded-2xl border border-white/10 bg-zinc-950/80 p-4 backdrop-blur-md md:block md:w-72 lg:w-80 ${
            selectedNode.cardPos ? '' : 'right-4 bottom-16 md:right-6 lg:right-10'
          }`}
          style={
            selectedNode.cardPos
              ? {
                  left: selectedNode.cardPos.x,
                  top: selectedNode.cardPos.y,
                }
              : undefined
          }
        >
          <div className="mb-2 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="bg-neon-lime h-1.5 w-1.5 rounded-full shadow-[0_0_10px_rgba(182,243,107,1)]" />
              <span className="text-neon-lime font-mono text-[10px] font-bold tracking-[0.3em] uppercase">
                {selectedNode.id} · Track
              </span>
            </div>
            <button
              type="button"
              onClick={() => setSelectedNode(null)}
              aria-label="Close"
              className="inline-flex min-h-9 min-w-9 touch-manipulation items-center justify-center font-mono text-[10px] tracking-widest text-zinc-400 uppercase transition-colors hover:text-white"
            >
              ✕
            </button>
          </div>
          <div className="font-heading text-lg leading-tight font-bold text-white">
            {selectedNode.label}
          </div>
          <p className="mt-2 font-sans text-xs leading-relaxed text-zinc-400">
            {selectedNode.description}
          </p>
          {selectedNode.link && (
            <Link
              href={selectedNode.link}
              className="text-neon-lime group mt-3 inline-flex items-center gap-1.5 font-mono text-[10px] font-bold tracking-[0.2em] uppercase transition-colors hover:text-white"
            >
              View Roadmap
              <span
                aria-hidden
                className="transition-transform group-hover:translate-x-1"
              >
                →
              </span>
            </Link>
          )}
        </div>
      )}

      {/* Scroll indicator */}
      <div className="pointer-events-none absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 lg:flex">
        <span className="font-mono text-[10px] tracking-[0.4em] text-zinc-600 uppercase">
          {settings?.hero_scroll_label || 'Scroll'}
        </span>
        <div className="h-8 w-[1px] bg-linear-to-b from-zinc-600 to-transparent" />
      </div>
    </section>
  );
}

export default Hero;
