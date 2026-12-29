import { describe, expect, it } from "vitest";
import { FIELD_GROUNDS, projectPlace, TOWNS } from "./places";
import { MAP_BOUNDS, MAP_HEIGHT, MAP_WIDTH } from "./mapPaths";

describe("projectPlace", () => {
  it("puts the north-west corner at the origin", () => {
    expect(projectPlace({ lat: MAP_BOUNDS.north, lon: MAP_BOUNDS.west })).toEqual({ x: 0, y: 0 });
  });

  it("puts the south-east corner at the far edge", () => {
    expect(projectPlace({ lat: MAP_BOUNDS.south, lon: MAP_BOUNDS.east })).toEqual({
      x: MAP_WIDTH,
      y: MAP_HEIGHT,
    });
  });

  it("keeps every park and town on the map", () => {
    for (const place of [...FIELD_GROUNDS, ...TOWNS]) {
      const { x, y } = projectPlace(place);
      expect(x > 0 && x < MAP_WIDTH && y > 0 && y < MAP_HEIGHT, place.name).toBe(true);
    }
  });
});
