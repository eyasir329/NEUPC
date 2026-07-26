/**
 * @file Shared horizontal-carousel footer for profile widgets that
 *   previously paginated their items. Replaces "Page X of Y" pagination
 *   with sliding groups of items and a dot-indicator strip — used by
 *   AchievementsWidget, ContestCredentialsWidget, WorkExperienceWidget,
 *   OfflineParticipationWidget, and SubjectMasteryWidget.
 * @module SlideDeck
 */

'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';

/**
 * @param {object} props
 * @param {number} props.slideCount - total number of slides.
 * @param {(index: number) => React.ReactNode} props.renderSlide - renders
 *   the group of items for a given slide index.
 */
export function SlideDeck({ slideCount, renderSlide }) {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(0);

  if (slideCount <= 1) return renderSlide(0);

  const goTo = (next) => {
    setDirection(next > index ? 1 : -1);
    setIndex(((next % slideCount) + slideCount) % slideCount);
  };

  return (
    <div>
      <div className="relative overflow-hidden">
        <AnimatePresence mode="wait" initial={false} custom={direction}>
          <motion.div
            key={index}
            custom={direction}
            initial={{ x: direction >= 0 ? 40 : -40, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: direction >= 0 ? -40 : 40, opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
          >
            {renderSlide(index)}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-white/[0.06] pt-4">
        <button
          type="button"
          onClick={() => goTo(index - 1)}
          className="cursor-pointer rounded-lg border border-white/[0.06] bg-white/[0.01] p-1 px-1.5 text-neutral-400 transition duration-150 hover:bg-white/[0.03] hover:text-neutral-200"
          title="Previous"
        >
          <ChevronLeft size={12} />
        </button>

        <div className="flex items-center gap-1.5">
          {Array.from({ length: slideCount }).map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => goTo(i)}
              className={`h-1.5 cursor-pointer rounded-full transition-all duration-200 ${
                i === index
                  ? 'w-4 bg-[#B6F36B]'
                  : 'w-1.5 bg-white/15 hover:bg-white/30'
              }`}
              title={`Slide ${i + 1}`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => goTo(index + 1)}
          className="cursor-pointer rounded-lg border border-white/[0.06] bg-white/[0.01] p-1 px-1.5 text-neutral-400 transition duration-150 hover:bg-white/[0.03] hover:text-neutral-200"
          title="Next"
        >
          <ChevronRight size={12} />
        </button>
      </div>
    </div>
  );
}
