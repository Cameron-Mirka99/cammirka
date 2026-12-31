/** Works out where the tree's rings and knots go. */

import type { Trip } from "@/lib/api/types";

/** The year the photography started: the ring at the center of the tree. */
export const FIRST_YEAR = 2024;
export const VIEW_SIZE = 400;
export const CENTER = VIEW_SIZE / 2;
export const BARK_WIDTH = 6;

const PITH_RADIUS = 5;
const MAX_RADIUS = 165;
/** Stops a very young tree from being blown up past the month names. */
const MAX_SCALE = 3;
const BASE_RING_WIDTH = 9;
/** Caps a huge year (about 1,000 photos) so it cannot squash the others. */
const MAX_EXTRA_WIDTH = 8;
const MIN_KNOT = 4;
const MAX_KNOT = 14;
const FULL_TURN = Math.PI * 2;

export type Ring = { year: number; inner: number; outer: number };
export type Knot = { trip: Trip; x: number; y: number; size: number; angle: number };

const yearOf = (trip: Trip) => Number(trip.startDate.slice(0, 4));

/** Today as "YYYY-MM-DD" on the visitor's own calendar. */
function localDay(date: Date) {
  const two = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
}

/** Trips that have begun; planned ones stay off the tree. */
export function startedTrips(trips: Trip[], today: Date) {
  return trips.filter((trip) => trip.startDate <= localDay(today));
}

/** One ring per year, each wider the more trip photos that year holds. */
function layoutRings(trips: Trip[], currentYear: number): Ring[] {
  const firstYear = Math.min(FIRST_YEAR, ...trips.map(yearOf));
  const years = Array.from({ length: currentYear - firstYear + 1 }, (_, index) => firstYear + index);
  const widths = years.map((year) => {
    const photos = trips.filter((trip) => yearOf(trip) === year).reduce((sum, trip) => sum + (trip.photoCount ?? 0), 0);
    return BASE_RING_WIDTH + Math.min(MAX_EXTRA_WIDTH, Math.sqrt(photos) / 4);
  });
  const total = widths.reduce((sum, width) => sum + width, PITH_RADIUS);
  const scale = Math.min(MAX_SCALE, MAX_RADIUS / total);
  let radius = PITH_RADIUS * scale;
  return years.map((year, index) => {
    const inner = radius;
    radius += widths[index]! * scale;
    return { year, inner, outer: radius };
  });
}

/** A ring's knots, at their months clockwise from the top, nudged apart. */
function layoutKnots(trips: Trip[], ring: Ring): Knot[] {
  const radius = (ring.inner + ring.outer) / 2;
  let taken = { angle: -FULL_TURN, size: 0 };
  return trips
    .filter((trip) => yearOf(trip) === ring.year)
    .sort((a, b) => a.startDate.localeCompare(b.startDate))
    .map((trip) => {
      const month = Number(trip.startDate.slice(5, 7));
      const size = Math.min(MAX_KNOT, MIN_KNOT + Math.sqrt(trip.photoCount ?? 0) / 5);
      // Far enough from the knot before it that the two do not overlap.
      const angle = Math.max(((month - 0.5) / 12) * FULL_TURN, taken.angle + (taken.size + size) / radius);
      taken = { angle, size };
      return { trip, size, angle, x: CENTER + radius * Math.sin(angle), y: CENTER - radius * Math.cos(angle) };
    });
}

/** The rings as they look when the tree has only grown out to `radius`. */
export function grownTo(rings: Ring[], radius: number) {
  return rings.filter((ring) => ring.inner < radius).map((ring) => ({ ...ring, outer: Math.min(ring.outer, radius) }));
}

/** The whole tree as of `today`. */
export function layoutTree(trips: Trip[], today: Date) {
  const shown = startedTrips(trips, today);
  const rings = layoutRings(shown, today.getFullYear());
  return { rings, knots: rings.flatMap((ring) => layoutKnots(shown, ring)) };
}
