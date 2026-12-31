/** One photo to choose as a trip's hero image: it dips when pressed and gets a checkmark. */

"use client";

import clsx from "clsx";
import { AnimatePresence, motion } from "framer-motion";
import type { Photo } from "@/lib/api/types";
import { getPhotoTitle } from "@/lib/photoTitle";

/** A small bounce as the photo becomes the choice. */
const CHOSEN_SCALE = [1, 1.08, 1];

/** A round badge whose tick draws itself. */
function CheckBadge() {
  return (
    <motion.span
      data-hero-check
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0, opacity: 0 }}
      transition={{ type: "spring", stiffness: 500, damping: 26 }}
      className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-accent text-white shadow"
    >
      <svg viewBox="0 0 16 16" aria-hidden className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
        <motion.path d="M3 8.5L6.5 12L13 4.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.1, duration: 0.25 }} />
      </svg>
    </motion.span>
  );
}

type HeroOptionProps = { photo: Photo; isChosen: boolean; onChoose: () => void };

export function HeroOption({ photo, isChosen, onChoose }: HeroOptionProps) {
  return (
    <motion.button
      type="button"
      aria-label={getPhotoTitle(photo)}
      aria-pressed={isChosen}
      onClick={onChoose}
      // No bounce for a choice that was already made when the form opened.
      initial={false}
      animate={{ scale: isChosen ? CHOSEN_SCALE : 1 }}
      whileTap={{ scale: 0.92 }}
      className={clsx("relative h-20 w-28 overflow-hidden rounded-md border-2 transition-colors", isChosen ? "border-accent" : "border-transparent")}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={photo.thumbnailUrl ?? photo.url} alt="" loading="lazy" className="h-full w-full object-cover" />
      <AnimatePresence initial={false}>{isChosen && <CheckBadge />}</AnimatePresence>
    </motion.button>
  );
}
