import { describe, expect, it } from "vitest";
import { depthAt, seasonFor, seasonStarts } from "./season";

/** A mid-month local date; `month` counts from 1. */
const inMonth = (month: number) => new Date(2026, month - 1, 15);

describe("seasonFor", () => {
  it("follows the calendar month", () => {
    expect([12, 1, 2].map((m) => seasonFor(inMonth(m)))).toEqual(["winter", "winter", "winter"]);
    expect([3, 5].map((m) => seasonFor(inMonth(m)))).toEqual(["spring", "spring"]);
    expect([6, 8].map((m) => seasonFor(inMonth(m)))).toEqual(["summer", "summer"]);
    expect([9, 11].map((m) => seasonFor(inMonth(m)))).toEqual(["autumn", "autumn"]);
  });

  it("lets the address preview another season", () => {
    expect(seasonFor(inMonth(1), "?season=summer")).toBe("summer");
  });

  it("ignores a preview that is not a season", () => {
    expect(seasonFor(inMonth(1), "?season=monsoon")).toBe("winter");
  });
});

describe("depthAt", () => {
  it("builds from a light covering at dawn to deep at night", () => {
    expect(depthAt(0, false)).toBeCloseTo(0.1);
    expect(depthAt(0.5, false)).toBeGreaterThan(depthAt(0, false));
    expect(depthAt(1, false)).toBeCloseTo(1);
  });

  it("holds steady for reduced motion", () => {
    expect(depthAt(0, true)).toBe(depthAt(1, true));
  });
});

describe("seasonStarts", () => {
  it("lists the next four changes, soonest first, with the days to each", () => {
    const starts = seasonStarts(new Date(2026, 11, 29, 15, 30));
    expect(starts.map((s) => s.season)).toEqual(["spring", "summer", "autumn", "winter"]);
    expect(starts[0].date).toEqual(new Date(2027, 2, 1));
    expect(starts[0].daysAway).toBe(62);
  });

  it("puts a season that starts today a year away", () => {
    const starts = seasonStarts(new Date(2027, 2, 1));
    expect(starts[0].season).toBe("summer");
    expect(starts[3]).toMatchObject({ season: "spring", date: new Date(2028, 2, 1) });
  });
});
