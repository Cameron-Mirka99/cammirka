import { describe, expect, it } from "vitest";
import type { Trip } from "@/lib/api/types";
import { CENTER, grownTo, layoutTree } from "./treeLayout";

const trip = (slug: string, startDate: string, photoCount = 100): Trip => ({
  slug,
  name: slug,
  place: "Somewhere",
  intro: "",
  abroad: false,
  startDate,
  endDate: startDate,
  tag: slug,
  heroKey: "",
  photoCount,
});

const day = (value: string) => new Date(`${value}T12:00:00`);
const widths = (trips: Trip[], today: string) => layoutTree(trips, day(today)).rings.map((ring) => ring.outer - ring.inner);

describe("layoutTree", () => {
  it("adds a whole ring on January 1", () => {
    expect(layoutTree([], day("2026-12-31")).rings.map((ring) => ring.year)).toEqual([2024, 2025, 2026]);
    expect(layoutTree([], day("2027-01-01")).rings.map((ring) => ring.year)).toEqual([2024, 2025, 2026, 2027]);
  });

  it("shows only as much wood as the tree has grown", () => {
    const { rings } = layoutTree([], day("2026-06-01"));
    const halfway = grownTo(rings, rings[1]!.inner + 1);
    expect(halfway.map((ring) => ring.year)).toEqual([2024, 2025]);
    expect(halfway[1]!.outer).toBe(rings[1]!.inner + 1);
  });

  it("widens a year's ring as its trip photos add up", () => {
    const [first, second, third] = widths([trip("a", "2025-06-01", 400)], "2026-06-01");
    expect(second).toBeGreaterThan(first!);
    expect(third).toBeCloseTo(first!);
  });

  it("leaves planned trips off until they begin", () => {
    const planned = [trip("alaska", "2026-07-03")];
    expect(layoutTree(planned, day("2026-07-02")).knots).toHaveLength(0);
    expect(layoutTree(planned, day("2026-07-03")).knots).toHaveLength(1);
  });

  it("puts a knot clockwise from the top by month", () => {
    const [knot] = layoutTree([trip("april", "2025-04-10")], day("2026-01-01")).knots;
    // April is just past a quarter turn: right of center and a little below.
    expect(knot!.x).toBeGreaterThan(CENTER);
    expect(knot!.y).toBeGreaterThan(CENTER);
  });

  it("nudges apart two trips in the same month", () => {
    const trips = [trip("a", "2025-06-01"), trip("b", "2025-06-20")];
    const [a, b] = layoutTree(trips, day("2026-01-01")).knots;
    expect(Math.hypot(a!.x - b!.x, a!.y - b!.y)).toBeGreaterThan(a!.size);
  });

  it("grows the center outward for a trip older than the first year", () => {
    expect(layoutTree([trip("old", "2022-05-01")], day("2026-01-01")).rings[0]!.year).toBe(2022);
  });
});
