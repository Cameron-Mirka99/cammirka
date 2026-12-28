/**
 * Silhouettes for the background wildlife. Each fills with the current text
 * color and supplies its own viewBox, so a shape can be swapped without moving
 * anything. All but the owl are traced from real photographs.
 */

import { DEER_TRACE, HERON_TRACE, OSPREY_TRACE, type Trace } from "./tracedPaths";

/** Draws one traced outline at whatever width its container gives it. */
function silhouette({ viewBox, d }: Trace) {
  return (
    <svg viewBox={viewBox} fill="currentColor" className="w-full">
      <path d={d} fillRule="evenodd" />
    </svg>
  );
}

export const HERON = silhouette(HERON_TRACE);
export const OSPREY = silhouette(OSPREY_TRACE);
export const DEER = silhouette(DEER_TRACE);

/** Drawn by hand, and kept that way by choice: there is no owl photo to trace. */
export const OWL = (
  <svg viewBox="-34 -26 68 52" fill="currentColor" className="w-full">
    {/* Eyes are holes in the body, so the sky shows through them. */}
    <path
      fillRule="evenodd"
      d="M-11-14L-10-24L-4-18Q0-20 4-18L10-24L11-14C16 2 10 18 0 20C-10 18-16 2-11-14ZM-7.5-9a3 3 0 1 0 6 0a3 3 0 1 0-6 0ZM1.5-9a3 3 0 1 0 6 0a3 3 0 1 0-6 0Z"
    />
    <path d="M-32 24Q0 18 32 20" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" />
  </svg>
);
