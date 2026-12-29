import { render } from "@testing-library/react";
import { motionValue } from "framer-motion";
import { describe, expect, it } from "vitest";
import { Canopy } from "./Canopy";
import { CLUSTERS, FOLIAGE } from "./canopyLayout";
import type { Season } from "./season";

/** Renders one season's growth on a bare branch. */
function show(season: Season | null) {
  return render(
    <svg>
      <Canopy season={season} depth={motionValue(0.5)} branches="M0 0L1 1" />
    </svg>
  ).container;
}

/** The colors of the leaves on screen, each listed once. */
function leafColors(container: HTMLElement) {
  const fills = [...container.querySelectorAll("[data-leaf]")].map((leaf) => leaf.getAttribute("fill"));
  return new Set(fills);
}

describe("Canopy", () => {
  it("is far thicker in summer than in spring", () => {
    const count = (season: Season) => show(season).querySelectorAll("[data-leaf]").length;
    expect(count("summer")).toBeGreaterThan(count("spring") * 3);
  });

  it("colors spring, summer and autumn leaves differently", () => {
    const all = (["spring", "summer", "autumn"] as const).flatMap((season) => [...leafColors(show(season))]);
    expect(new Set(all).size).toBe(all.length);
  });

  it("has buds in spring only", () => {
    expect(show("spring").querySelector("[data-bud]")).not.toBeNull();
    expect(show("summer").querySelector("[data-bud]")).toBeNull();
  });

  it("grows nothing until the season is known", () => {
    expect(show(null).querySelector("[data-leaf], [data-bud], [data-snow]")).toBeNull();
  });
});

describe("canopy layout", () => {
  it("keeps every leaf near its clump, away from the trunk's length", () => {
    for (const leaf of FOLIAGE.autumn.leaves) {
      const clump = CLUSTERS[leaf.cluster];
      // Clumps are a little wider than they are tall.
      expect(Math.abs(leaf.x - clump.x)).toBeLessThanOrEqual(clump.spread * 1.15);
      expect(Math.abs(leaf.y - clump.y)).toBeLessThanOrEqual(clump.spread * 0.8);
    }
  });
});
