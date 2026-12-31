import { describe, expect, it } from "vitest";
import { formatTripDates } from "./tripDates";

/** Intl uses thin spaces and an en dash; compare with plain characters. */
const plain = (text: string) => text.replace(/\s+/g, " ").replace("–", "-");

describe("formatTripDates", () => {
  it("shares the month and year within one month", () => {
    expect(plain(formatTripDates("2029-07-03", "2029-07-18"))).toBe("July 3 - 18, 2029");
  });

  it("shows one date for a day trip", () => {
    expect(formatTripDates("2029-07-03", "2029-07-03")).toBe("July 3, 2029");
  });

  it("shows both years across New Year", () => {
    expect(plain(formatTripDates("2029-12-28", "2030-01-04"))).toBe("December 28, 2029 - January 4, 2030");
  });
});
