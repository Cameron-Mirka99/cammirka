import { render } from "@testing-library/react";
import { motionValue } from "framer-motion";
import { describe, expect, it } from "vitest";
import { Ground } from "./Ground";
import { SideTrunks } from "./SideTrunks";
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
  /** Rough brightness of a "#rrggbb" color. */
  const brightness = (hex: string) => [1, 3, 5].reduce((sum, i) => sum + parseInt(hex.slice(i, i + 2), 16), 0);
  const seasons: Season[] = ["spring", "summer", "autumn", "winter"];

  it("gives every season a color for each time of day", () => {
    for (const season of seasons) expect(skyTints(season)).toHaveLength(skyTints(null).length);
  });

  it("is lighter in spring than in summer all through the day", () => {
    skyTints("spring").forEach((color, i) => {
      expect(brightness(color)).toBeGreaterThan(brightness(skyTints("summer")[i]));
    });
  });
});
