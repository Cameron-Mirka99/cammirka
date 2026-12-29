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

  it.each<Season>(["spring", "autumn"])("gathers litter on the ground in %s", (season) => {
    expect(show(season).querySelector("[data-litter]")).not.toBeNull();
  });

  it("leaves the summer ground clear under a full canopy", () => {
    const summer = show("summer");
    expect(summer.querySelector("[data-leaf]")).not.toBeNull();
    expect(summer.querySelector("[data-litter], [data-snow]")).toBeNull();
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
