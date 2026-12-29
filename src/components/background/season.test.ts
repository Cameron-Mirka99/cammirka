import { describe, expect, it } from "vitest";
import { depthAt, seasonFor } from "./season";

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
