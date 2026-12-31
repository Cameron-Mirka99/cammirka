/** Writes a trip's dates the way people say them. */

const format = new Intl.DateTimeFormat("en-US", {
  month: "long",
  day: "numeric",
  year: "numeric",
  // The stored days have no time zone; reading them as UTC keeps them unshifted.
  timeZone: "UTC",
});

/** "July 3 – 18, 2029", or a single date for a day trip. */
export function formatTripDates(startDate: string, endDate: string) {
  return format.formatRange(new Date(startDate), new Date(endDate));
}
