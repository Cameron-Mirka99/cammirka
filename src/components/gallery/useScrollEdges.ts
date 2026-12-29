"use client";

import { useCallback, useEffect, useState, type RefObject } from "react";

/** Leftover pixels that count as "at the end"; zoomed pages report fractions. */
const EDGE_SLACK_PX = 2;

export type ScrollEdges = { canScrollBack: boolean; canScrollForward: boolean };

type ScrollMetrics = Pick<HTMLElement, "scrollLeft" | "clientWidth" | "scrollWidth">;

/** Says which directions a horizontal scroller can still move in. */
export function scrollEdges({ scrollLeft, clientWidth, scrollWidth }: ScrollMetrics): ScrollEdges {
  return {
    canScrollBack: scrollLeft > EDGE_SLACK_PX,
    canScrollForward: scrollLeft + clientWidth < scrollWidth - EDGE_SLACK_PX,
  };
}

/**
 * Tracks a scroller's edges as it scrolls or resizes. Pass whatever fills the
 * scroller as `content`, so new items are measured too.
 */
export function useScrollEdges(ref: RefObject<HTMLElement | null>, content: unknown) {
  const [edges, setEdges] = useState<ScrollEdges>({
    canScrollBack: false,
    canScrollForward: false,
  });
  const measure = useCallback(() => {
    if (ref.current) setEdges(scrollEdges(ref.current));
  }, [ref]);

  useEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure, content]);

  return { ...edges, onScroll: measure };
}
