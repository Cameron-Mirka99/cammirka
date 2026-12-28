import { describe, expect, it } from "vitest";
import {
  DAY_LENGTH_PX,
  MIN_DAY_MS,
  presenceAt,
  progressForScroll,
  stepToward,
} from "./skyTimeline";

describe("progressForScroll", () => {
  it("depends only on distance scrolled", () => {
    expect(progressForScroll(0)).toBe(0);
    expect(progressForScroll(DAY_LENGTH_PX / 2)).toBe(0.5);
  });

  it("holds at dawn and night outside the day", () => {
    expect(progressForScroll(-80)).toBe(0);
    expect(progressForScroll(DAY_LENGTH_PX * 3)).toBe(1);
  });
});

describe("stepToward", () => {
  it("never moves faster than the minimum day length allows", () => {
    const frame = 16;
    expect(stepToward(0, 1, frame)).toBeCloseTo(frame / MIN_DAY_MS);
    expect(stepToward(1, 0, frame)).toBeCloseTo(1 - frame / MIN_DAY_MS);
  });

  it("eases small moves and then settles exactly", () => {
    const next = stepToward(0.5, 0.51, 16);
    expect(next).toBeGreaterThan(0.5);
    expect(next).toBeLessThan(0.51);
    expect(stepToward(0.5, 0.5001, 16)).toBe(0.5001);
  });
});

describe("presenceAt", () => {
  it("is full at its own time and gone well away from it", () => {
    expect(presenceAt(0.66, 0.66)).toBe(1);
    expect(presenceAt(0, 0.66)).toBe(0);
  });
});
