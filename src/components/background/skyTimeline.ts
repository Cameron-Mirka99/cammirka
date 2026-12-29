/**
 * The "rules" of the background's day: how far you scroll to get through it,
 * how fast it may change, and what color the sky is along the way.
 *
 * Progress runs from 0 (dawn) to 1 (night).
 */

import type { Season } from "./season";

/**
 * Pixels of scrolling for a full dawn-to-night day. Deliberately a fixed
 * distance, not a share of the page: a short page only reaches morning instead
 * of racing to night, and "Load more" cannot make the sky jump backwards.
 */
export const DAY_LENGTH_PX = 4800;

/** As late as the day gets outside the Archive: afternoon, short of dusk. */
export const AFTERNOON = 0.5;

/** A full day never plays faster than this, however far the scroll jumps. */
export const MIN_DAY_MS = 1500;

/** Time constant of the ease toward the scroll position. */
const EASE_MS = 220;

/** Gap small enough to finish outright, so the ease does not run forever. */
const SETTLED_GAP = 0.0005;

/** Where each time of day sits on the 0-1 progress line. */
export const DAY_TIMES = { dawn: 0, day: 0.33, dusk: 0.66, night: 1 } as const;

/** The times of day at which the sky wash has a set color. */
export const SKY_TINT_STOPS = [DAY_TIMES.dawn, DAY_TIMES.day, DAY_TIMES.dusk, DAY_TIMES.night];

/**
 * Sky wash laid over the base green, used until the season is known. Dawn and
 * dusk are warm but muted: a strong orange drowns the scenery and the season.
 */
const SKY_TINTS = ["#a38d68", "#6d8250", "#8c684c", "#0c2a2c"];

/** Each season's light: spring pale and fresh, summer deep, autumn golden. */
const SEASON_TINTS: Record<Season, string[]> = {
  spring: ["#a9a878", "#a6c26a", "#948258", "#14332c"],
  summer: ["#7c7c52", "#3c6134", "#705c3e", "#08251f"],
  autumn: ["#b0915c", "#998844", "#94603f", "#2a1c22"],
  winter: ["#98868f", "#6f8c9c", "#76637f", "#0e2440"],
};

/** One wash color per stop, for the season shown (null before it is known). */
export function skyTints(season: Season | null): string[] {
  return season ? SEASON_TINTS[season] : SKY_TINTS;
}

/** Keeps `value` inside [min, max]. */
function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * The latest time of day a page can reach. Only the Archive, including a photo
 * opened from it, goes all the way to night.
 */
export function dayLimitFor(pathname: string): number {
  return /^\/archive(\/|$)/.test(pathname) ? DAY_TIMES.night : AFTERNOON;
}

/** Time of day for a scroll offset; holds at `limit` however far past it. */
export function progressForScroll(scrollY: number, limit: number = DAY_TIMES.night): number {
  return clamp(scrollY / DAY_LENGTH_PX, 0, limit);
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
