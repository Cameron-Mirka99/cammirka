/** Checks what the admin form sends for a trip, and builds its web address. */

export type TripInput = {
  /** Present when editing an existing trip. */
  slug?: string;
  name: string;
  place: string;
  intro: string;
  /** Outside the US, which colors the knot differently. */
  abroad: boolean;
  /** "YYYY-MM-DD" */
  startDate: string;
  endDate: string;
  /** Tag label whose photos make up the trip. Blank means "make one". */
  tag: string;
  /** Photo key of the hero image. Blank means "use the first photo". */
  heroKey: string;
  /** The part of the hero to keep in view, in percent across and down. Absent means the center. */
  heroFocus?: { x: number; y: number };
};

const MAX_SLUG_LENGTH = 60;

const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");

/** A point inside the photo, or undefined if none was sent. */
function parseFocus(value: unknown) {
  const { x, y } = (value ?? {}) as { x?: unknown; y?: unknown };
  if (!Number.isFinite(x) || !Number.isFinite(y)) return undefined;
  const inside = (share: unknown) => Math.min(100, Math.max(0, share as number));
  return { x: inside(x), y: inside(y) };
}

/** True for a real calendar day written as "YYYY-MM-DD". */
function isDay(value: string) {
  const time = Date.parse(`${value}T00:00:00Z`);
  // Date.parse rolls 31 February over into March, so compare the round trip.
  return !Number.isNaN(time) && new Date(time).toISOString().slice(0, 10) === value;
}

/** "Great Smoky Mountains!" becomes "great-smoky-mountains". */
export function slugify(name: string) {
  return name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, MAX_SLUG_LENGTH)
    .replace(/^-+|-+$/g, "");
}

/** The slug for a new trip, numbered if another trip already has it. */
export function freeSlug(name: string, taken: string[]) {
  const base = slugify(name) || "trip";
  let slug = base;
  for (let number = 2; taken.includes(slug); number += 1) slug = `${base}-${number}`;
  return slug;
}

function problemWith(input: TripInput) {
  if (!input.name) return "A trip needs a name.";
  if (!input.place) return "A trip needs a place.";
  if (!isDay(input.startDate)) return "The start date is not a valid date.";
  if (!isDay(input.endDate)) return "The end date is not a valid date.";
  if (input.endDate < input.startDate) return "The trip ends before it starts.";
  return null;
}

/** Trims the request into a trip, or says why it cannot be saved. */
export function parseTripInput(body: Record<string, unknown>): { input: TripInput } | { error: string } {
  const startDate = text(body.startDate);
  const heroFocus = parseFocus(body.heroFocus);
  const input: TripInput = {
    slug: text(body.slug) || undefined,
    name: text(body.name),
    place: text(body.place),
    intro: text(body.intro),
    abroad: body.abroad === true,
    startDate,
    // A day trip only needs one date.
    endDate: text(body.endDate) || startDate,
    tag: text(body.tag),
    heroKey: text(body.heroKey),
    // Left out entirely when unset: DynamoDB refuses undefined values.
    ...(heroFocus && { heroFocus }),
  };
  const error = problemWith(input);
  return error ? { error } : { input };
}
