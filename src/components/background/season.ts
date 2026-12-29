/**
 * The "rules" of the background's year: which season it is, and how much snow,
 * or how many leaves have gathered by a given point in the day.
 */

export type Season = "spring" | "summer" | "autumn" | "winter";

/** In the order of the year, so each is followed by the next. */
const SEASONS: readonly Season[] = ["spring", "summer", "autumn", "winter"];

/**
 * Seasons by calendar month, January first. Whole months, Northern hemisphere:
 * the photographs are from Central Ohio.
 */
const SEASON_BY_MONTH: readonly Season[] = [
  "winter", "winter", "spring", "spring", "spring", "summer",
  "summer", "summer", "autumn", "autumn", "autumn", "winter",
];

/** Gathered depth shown to visitors who ask for less motion. */
const STILL_DEPTH = 0.6;

/** Depth already on the ground at dawn, so the season shows before scrolling. */
const DAWN_DEPTH = 0.1;

/** Depth changes in steps this size, to limit how often outlines are rebuilt. */
const DEPTH_STEP = 0.02;

/**
 * The season to show.
 *
 * @param date the visitor's current date.
 * @param search the page's query string; `?season=winter` previews a season.
 */
export function seasonFor(date: Date, search = ""): Season {
  const asked = new URLSearchParams(search).get("season");
  const preview = SEASONS.find((season) => season === asked);
  return preview ?? SEASON_BY_MONTH[date.getMonth()];
}

/** The season that follows `season`, wrapping from winter back to spring. */
export function nextSeason(season: Season): Season {
  return SEASONS[(SEASONS.indexOf(season) + 1) % SEASONS.length];
}

/**
 * How much has gathered on the ground and pines, from 0 (nothing) to 1 (deep).
 * It builds as the day goes on, and holds steady for reduced motion.
 */
export function depthAt(progress: number, still: boolean): number {
  if (still) return STILL_DEPTH;
  const depth = DAWN_DEPTH + progress * (1 - DAWN_DEPTH);
  return Math.round(depth / DEPTH_STEP) * DEPTH_STEP;
}
