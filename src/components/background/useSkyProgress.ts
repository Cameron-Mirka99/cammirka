"use client";

import { useRef } from "react";
import { usePathname } from "next/navigation";
import { useAnimationFrame, useMotionValue, type MotionValue } from "framer-motion";
import { dayLimitFor, progressForScroll, stepToward } from "./skyTimeline";

/**
 * The time of day as a motion value that follows the scroll position smoothly.
 * A motion value (not state) so scrolling never re-renders React.
 *
 * @returns progress from 0 (dawn) to 1 (night); only the Archive reaches night.
 */
export function useSkyProgress(): MotionValue<number> {
  const progress = useMotionValue(0);
  const started = useRef(false);
  const limit = dayLimitFor(usePathname());

  useAnimationFrame((_, delta) => {
    const target = progressForScroll(window.scrollY, limit);
    // A reload part-way down a page starts at that time rather than replaying.
    const next = started.current ? stepToward(progress.get(), target, delta) : target;
    started.current = true;
    progress.set(next);
  });

  return progress;
}
