/**
 * The "rules" of the background's day: how far you scroll to get through it,
 * how fast it may change, and what color the sky is along the way.
 *
 * Progress runs from 0 (dawn) to 1 (night).
 */

/**
 * Pixels of scrolling for a full dawn-to-night day. Deliberately a fixed
 * distance, not a share of the page: a short page only reaches morning instead
 * of racing to night, and "Load more" cannot make the sky jump backwards.
 */
export const DAY_LENGTH_PX = 2400;

/** A full day never plays faster than this, however far the scroll jumps. */
export const MIN_DAY_MS = 1500;

/** Time constant of the ease toward the scroll position. */
const EASE_MS = 220;

/** Gap small enough to finish outright, so the ease does not run forever. */
const SETTLED_GAP = 0.0005;

/** Where each time of day sits on the 0-1 progress line. */
export const DAY_TIMES = { dawn: 0, day: 0.33, dusk: 0.66, night: 1 } as const;

/** Sky wash laid over the base green: warm at dawn and dusk. */
export const SKY_TINTS = {
  stops: [DAY_TIMES.dawn, DAY_TIMES.day, DAY_TIMES.dusk, DAY_TIMES.night],
  colors: ["#c17f3a", "#6d8250", "#a4531f", "#0c2a2c"],
};

/** Keeps `value` inside [min, max]. */
function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Time of day for a scroll offset; holds at night past the end of the day. */
export function progressForScroll(scrollY: number): number {
  return clamp(scrollY / DAY_LENGTH_PX, 0, 1);
}

/**
 * One animation frame of movement from `current` toward `target`: eased, and
 * speed-limited so a tag filter or page change cannot flash through the day.
 */
export function stepToward(current: number, target: number, deltaMs: number): number {
  const gap = target - current;
  if (Math.abs(gap) < SETTLED_GAP) return target;
  const eased = gap * (1 - Math.exp(-deltaMs / EASE_MS));
  const limit = deltaMs / MIN_DAY_MS;
  return current + clamp(eased, -limit, limit);
}

/**
 * How visible something tied to one time of day is: fully shown near `center`,
 * then fading out as the day moves on.
 */
export function presenceAt(progress: number, center: number): number {
  return clamp(1.6 - Math.abs(progress - center) * 7, 0, 1);
}
