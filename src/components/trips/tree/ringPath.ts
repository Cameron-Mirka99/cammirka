/** Draws a ring's edge with the slight unevenness of real wood. */

import { CENTER } from "./treeLayout";

const POINTS = 90;

/** How far a ring's edge strays from a true circle at `angle`. */
export function ringWobble(angle: number, seed: number) {
  return Math.sin(3 * angle + seed * 0.7) * 1.3 + Math.sin(5 * angle + seed * 1.9) * 0.8;
}

/**
 * A closed SVG path around the center. The wobble depends only on `seed`, so
 * each ring keeps its own shape as the tree grows.
 */
export function ringPath(radius: number, seed: number) {
  const points = Array.from({ length: POINTS }, (_, index) => {
    const angle = (index / POINTS) * Math.PI * 2;
    const reach = radius + ringWobble(angle, seed);
    return `${(CENTER + reach * Math.sin(angle)).toFixed(1)} ${(CENTER - reach * Math.cos(angle)).toFixed(1)}`;
  });
  return `M${points.join("L")}Z`;
}
