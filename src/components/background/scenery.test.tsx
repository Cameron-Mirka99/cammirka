import { render } from "@testing-library/react";
import { motionValue } from "framer-motion";
import { describe, expect, it } from "vitest";
import { Ground } from "./Ground";
import { SideTrunks } from "./SideTrunks";
import { CANOPY_LEAVES, CLUSTERS } from "./canopyLayout";
import { snowPath } from "./ridgePaths";
import type { Season } from "./season";
import { skyTints } from "./skyTimeline";

/** Renders the trunks and ground for one season at full depth. */
function show(season: Season) {
  const depth = motionValue(1);
  return render(
    <>
      <SideTrunks season={season} depth={depth} />
      <Ground season={season} depth={depth} />
    </>
  ).container;
}

describe("seasonal scenery", () => {
  it("has bare snowy branches and a snow bank in winter", () => {
    const winter = show("winter");
    expect(winter.querySelector("[data-leaf]")).toBeNull();
    expect(winter.querySelector("[data-snow]")).not.toBeNull();
    expect(winter.querySelector("[data-snow-bank]")).not.toBeNull();
  });

  it("has turning leaves above the fallen ones in autumn", () => {
    const autumn = show("autumn");
    expect(autumn.querySelector("[data-leaf]")?.getAttribute("fill")).toMatch(/--leaf-/);
    expect(autumn.querySelector("[data-litter]")).not.toBeNull();
  });

  it.each<Season>(["spring", "summer"])("leaves the %s ground clear under a full canopy", (season) => {
    const scene = show(season);
    expect(scene.querySelector("[data-leaf]")).not.toBeNull();
    expect(scene.querySelector("[data-litter], [data-snow]")).toBeNull();
  });
});

describe("canopy layout", () => {
  it("keeps every leaf within its clump, away from the trunk's length", () => {
    for (const leaf of CANOPY_LEAVES) {
      const clump = CLUSTERS[leaf.cluster];
      // Clumps are a little wider than they are tall.
      expect(Math.abs(leaf.x - clump.x)).toBeLessThanOrEqual(clump.spread * 1.15);
      expect(Math.abs(leaf.y - clump.y)).toBeLessThanOrEqual(clump.spread * 0.8);
    }
  });
});

describe("snowPath", () => {
  const shape = { crest: 270, roll: 30, phase: 2.6, pines: 4, pineHeight: 52 };

  it("deepens as more snow gathers", () => {
    expect(snowPath(shape, 1)).not.toBe(snowPath(shape, 0.1));
  });

  it("caps every pine", () => {
    // One outline per pine, plus the band along the crest.
    expect(snowPath(shape, 0.5).match(/M/g)).toHaveLength(shape.pines + 1);
  });
});

describe("skyTints", () => {
  it("cools the winter sky and keeps the usual one otherwise", () => {
    expect(skyTints("winter")).not.toEqual(skyTints(null));
    expect(skyTints("summer")).toEqual(skyTints(null));
    expect(skyTints("winter")).toHaveLength(skyTints(null).length);
  });
});
