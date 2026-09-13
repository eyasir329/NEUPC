/**
 * @file Public notice banner for the homepage.
 * @module NoticeBanner
 *
 * Renders at most one notice, and only when it has been explicitly marked for
 * a public audience. Notices default to internal: an unmarked notice never
 * reaches this banner, so admin scratch notes cannot leak onto the front page.
 */

'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Megaphone, ArrowRight } from 'lucide-react';

/** Audience values that make a notice world-visible. */
const PUBLIC_AUDIENCES = new Set(['public', 'all', 'everyone']);

export function selectPublicNotice(notices) {
  if (!Array.isArray(notices)) return null;
  const eligible = notices.filter((n) => {
    const audience = String(n?.target_audience ?? '').toLowerCase();
    return PUBLIC_AUDIENCES.has(audience) && n?.title;
  });
  if (eligible.length === 0) return null;
  // getActiveNotices already orders pinned first, then newest.
  return eligible[0];
}

function NoticeBanner({ notices = [] }) {
  const notice = selectPublicNotice(notices);
  if (!notice) return null;

  const urgent = notice.priority === 'high' || notice.priority === 'urgent';

  return (
    <motion.aside
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      aria-label="Club announcement"
      className="relative z-20 px-4 pt-4 sm:px-6 lg:px-8"
    >
      <div
        className={`mx-auto flex max-w-screen-2xl flex-col gap-2 rounded-2xl border px-4 py-3 backdrop-blur-xl sm:flex-row sm:items-center sm:gap-4 sm:px-6 ${
          urgent
            ? 'border-neon-lime/40 bg-neon-lime/10'
            : 'border-white/10 bg-white/5'
        }`}
      >
        <span className="flex items-center gap-2">
          <Megaphone
            className={`h-4 w-4 shrink-0 ${urgent ? 'text-neon-lime' : 'text-neon-violet'}`}
            aria-hidden="true"
          />
          <span className="font-heading text-[10px] font-bold tracking-widest text-zinc-400 uppercase">
            Announcement
          </span>
        </span>

        <p className="min-w-0 flex-1 text-sm text-zinc-200">
          <span className="line-clamp-1">{notice.title}</span>
        </p>

        <Link
          href="/events"
          className="font-heading hover:text-neon-lime inline-flex shrink-0 items-center gap-1 text-[10px] font-bold tracking-widest text-zinc-400 uppercase transition-colors focus-visible:ring-2 focus-visible:outline-none"
        >
          Details
          <ArrowRight className="h-3 w-3" aria-hidden="true" />
        </Link>
      </div>
    </motion.aside>
  );
}

export default NoticeBanner;
