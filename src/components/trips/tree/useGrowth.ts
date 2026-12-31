/** Grows the tree from its center the first time it is seen in a visit. */

"use client";

import { useEffect, useState } from "react";
import { animate } from "framer-motion";
import { prefersReducedMotion } from "@/lib/hooks/useReducedMotion";

export const GROWN_KEY = "trip-tree-grown";
const GROW_SECONDS = 2.4;

/** True until the growth has played through once this visit. */
export function shouldGrow() {
  return !prefersReducedMotion() && !window.sessionStorage.getItem(GROWN_KEY);
}

type GrowthOptions = { isWaiting?: boolean; seconds?: number };

/**
 * The radius the tree has reached: climbs from `from` to `to` once per visit,
 * and is simply `to` after that or for visitors who prefer less motion.
 */
export function useGrowth(from: number, to: number, options: GrowthOptions = {}) {
  const { isWaiting = false, seconds = GROW_SECONDS } = options;
  // null means not growing. Read once, so the full tree never flashes first.
  const [radius, setRadius] = useState<number | null>(() => (shouldGrow() ? from : null));

  useEffect(() => {
    if (isWaiting || !shouldGrow()) return;
    const controls = animate(from, to, {
      duration: seconds,
      ease: "easeOut",
      onUpdate: setRadius,
      // Marked only at the end, so an interrupted growth plays again.
      onComplete: () => {
        window.sessionStorage.setItem(GROWN_KEY, "yes");
        setRadius(null);
      },
    });
    return () => controls.stop();
  }, [from, to, isWaiting, seconds]);

  return radius ?? to;
}
