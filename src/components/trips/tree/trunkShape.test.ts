import { describe, expect, it } from "vitest";
import { trunkFrame } from "./trunkShape";

const trunk = { x: 1000, top: 0, bottom: 800, topHalfWidth: 10, bottomHalfWidth: 20, opacity: 0.3 };
const disc = { x: 400, y: 300, radius: 150, scale: 1, seed: 3 };

const points = (path: string) =>
  path.slice(1, -1).split("L").map((point) => point.split(" ").map(Number) as [number, number]);

describe("trunkFrame", () => {
  it("starts as the standing trunk", () => {
    const frame = trunkFrame(0, trunk, disc);
    const xs = points(frame.d).map(([x]) => x);
    const ys = points(frame.d).map(([, y]) => y);
    expect([Math.min(...xs), Math.max(...xs)]).toEqual([expect.closeTo(980, 0), expect.closeTo(1020, 0)]);
    expect([Math.min(...ys), Math.max(...ys)]).toEqual([0, 800]);
    expect(frame.opacity).toBe(0.3);
  });

  it("ends as the bark circle of bare wood", () => {
    const frame = trunkFrame(1, trunk, disc);
    for (const [x, y] of points(frame.d)) expect(Math.abs(Math.hypot(x - 400, y - 300) - 150)).toBeLessThan(3);
    expect(frame.fill).toContain("var(--surface) 100%");
    expect(frame.opacity).toBe(1);
  });
});
