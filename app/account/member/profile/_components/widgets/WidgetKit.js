/**
 * @file Shared presentational primitives for the member-profile widgets.
 *
 * The ported widgets each hand-rolled their own header, badge, empty state
 * and metadata row, which drifted into ~15 different type scales (body text
 * ranged from 9px to 12px across cards). These primitives fix one readable
 * scale and one header treatment so every section reads as the same product.
 *
 * Type scale used across the profile:
 *   - Section title  : text-sm  font-black uppercase tracking-widest (mono)
 *   - Item title     : text-base font-bold
 *   - Body / prose   : text-sm  leading-relaxed
 *   - Metadata       : text-xs  (mono)
 *   - Badge          : text-[11px] mono, never smaller
 *
 * The one sanctioned exception to the 11px floor is data-visualisation
 * chrome that is positioned against a grid and would collide or overflow at
 * a larger size: the SVG axis ticks in ContestRatingChart and the
 * month/weekday gutter labels in SubmissionHeatmap. Those are labelled in
 * place; everything else — including tooltip and legend *prose* inside those
 * same two widgets — follows the scale above.
 *
 * @module WidgetKit
 */

'use client';

import { GlassCard } from '@/app/account/_components/ui';

/**
 * Accent tokens. The first four are *decorative* — they distinguish one
 * section from the next and carry no meaning. The last three are *semantic*
 * and should be chosen for what they say, not how they look.
 *
 * Deliberately NOT a token: emerald 600–950, which SubmissionHeatmap uses as
 * a sequential intensity ramp. That is a scale, not an accent; folding it in
 * here would invite someone to "unify" it and destroy the ramp.
 */
const ACCENTS = {
  lime: {
    text: 'text-[#B6F36B]',
    chip: 'border-[#B6F36B]/20 bg-[#B6F36B]/10 text-[#B6F36B]',
  },
  sky: {
    text: 'text-sky-400',
    chip: 'border-sky-500/20 bg-sky-500/10 text-sky-300',
  },
  pink: {
    text: 'text-pink-400',
    chip: 'border-pink-500/20 bg-pink-500/10 text-pink-300',
  },
  amber: {
    text: 'text-amber-400',
    chip: 'border-amber-500/20 bg-amber-500/10 text-amber-300',
  },

  success: {
    text: 'text-emerald-400',
    chip: 'border-emerald-500/20 bg-emerald-500/10 text-emerald-300',
  },
  danger: {
    text: 'text-rose-400',
    chip: 'border-rose-500/20 bg-rose-500/10 text-rose-300',
  },
  info: {
    text: 'text-violet-400',
    chip: 'border-violet-500/20 bg-violet-500/10 text-violet-300',
  },
};

/**
 * Card header — mirrors the public site's SectionEyebrow rhythm (accent dot,
 * mono uppercase label, optional right-aligned count) so the dashboard and
 * the public pages share a visual language.
 */
export function WidgetHeader({
  icon: Icon,
  title,
  accent = 'lime',
  right,
  as: Heading = 'h3',
  className = '',
}) {
  const a = ACCENTS[accent] ?? ACCENTS.lime;
  return (
    <div
      className={`mb-5 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b border-white/[0.06] pb-3 ${className}`}
    >
      <div className="flex min-w-0 items-center gap-2.5">
        {Icon ? (
          <Icon size={16} className={`${a.text} shrink-0`} />
        ) : (
          <span
            className={`h-1.5 w-1.5 shrink-0 rounded-full ${a.text} bg-current`}
          />
        )}
        {/* Wraps rather than truncating — a clipped section title ("Academic
            Qualificatio…") is worse than a two-line one in a narrow sidebar. */}
        <Heading
          className={`min-w-0 font-mono text-sm font-black tracking-widest uppercase ${a.text}`}
        >
          {title}
        </Heading>
      </div>
      {right != null && (
        // `min-w-0` (not `shrink-0`) so the slot can hold a full-width control
        // — e.g. a platform <select> that stretches on narrow cards — while
        // plain text counts still sit flush right and never wrap mid-word.
        <div className="min-w-0 font-mono text-xs font-bold tracking-wider whitespace-nowrap text-neutral-400">
          {right}
        </div>
      )}
    </div>
  );
}

/** Count/status chip for a header's right slot. */
export function WidgetCount({ children, accent = 'lime' }) {
  const a = ACCENTS[accent] ?? ACCENTS.lime;
  return (
    <span
      className={`rounded-full border px-2.5 py-1 font-mono text-[11px] font-bold tracking-wider ${a.chip}`}
    >
      {children}
    </span>
  );
}

/** Small uppercase tag — skills, statuses, levels. */
export function Tag({ children, className = '' }) {
  return (
    <span
      className={`rounded-md border border-[#B6F36B]/15 bg-[#B6F36B]/8 px-2 py-0.5 font-mono text-[11px] font-bold tracking-wide text-[#B6F36B] ${className}`}
    >
      {children}
    </span>
  );
}

/** Metadata line — dates, venues, issuers. */
export function Meta({ icon: Icon, children, className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 font-mono text-xs text-neutral-400 ${className}`}
    >
      {Icon && <Icon size={12} className="shrink-0 text-neutral-500" />}
      {children}
    </span>
  );
}

/** Hoverable item surface shared by every list row across the profile. */
export function ItemCard({ children, className = '' }) {
  return (
    <div
      className={`group rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 transition-all duration-300 hover:border-[#B6F36B]/25 hover:bg-white/[0.04] ${className}`}
    >
      {children}
    </div>
  );
}

/** Consistent empty state — replaces six near-identical hand-rolled blocks. */
export function WidgetEmpty({ icon: Icon, title, hint }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-white/[0.06] px-6 py-12 text-center">
      {Icon && <Icon size={28} className="mb-3 text-neutral-700" />}
      <p className="text-sm font-semibold text-neutral-400">{title}</p>
      {hint && (
        <p className="mt-1.5 max-w-xs text-xs text-neutral-600">{hint}</p>
      )}
    </div>
  );
}

export { GlassCard };
