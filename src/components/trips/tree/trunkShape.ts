/** The frames of a standing trunk turning to show its rings. */

import type { TrunkOutline } from "@/components/background/frontTrunk";
import { ringWobble } from "./ringPath";

/** Where the trunk ends up: the tree's bark circle, in screen pixels. */
export type Disc = { x: number; y: number; radius: number; scale: number; seed: number };

const POINTS = 90;
/** Above 1 squares off the circle of points into a column's outline. */
const SQUARENESS = 1.6;
/** Shares of the journey: it has arrived by `ARRIVES`, and starts to turn at `TURNS`. */
const ARRIVES = 0.7;
const TURNS = 0.4;
/** The column's half sizes, against the disc's radius, when it reaches the middle. */
const ZOOMED = { top: 0.45, bottom: 0.6, height: 1.3 };

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));
const mix = (from: number, to: number, share: number) => from + (to - from) * share;

/** Slow at both ends. */
function ease(share: number) {
  const t = clamp(share, 0, 1);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/** The column on its way to the middle, growing as it comes closer. */
function columnAt(share: number, trunk: TrunkOutline, disc: Disc) {
  return {
    x: mix(trunk.x, disc.x, share),
    y: mix((trunk.top + trunk.bottom) / 2, disc.y, share),
    halfHeight: mix((trunk.bottom - trunk.top) / 2, disc.radius * ZOOMED.height, share),
    topHalfWidth: mix(trunk.topHalfWidth, disc.radius * ZOOMED.top, share),
    bottomHalfWidth: mix(trunk.bottomHalfWidth, disc.radius * ZOOMED.bottom, share),
  };
}

/** The outline partway between the column and the disc. */
function outline(turn: number, column: ReturnType<typeof columnAt>, disc: Disc) {
  const points = Array.from({ length: POINTS }, (_, index) => {
    const angle = (index / POINTS) * Math.PI * 2;
    const across = clamp(Math.sin(angle) * SQUARENESS, -1, 1);
    const down = clamp(-Math.cos(angle) * SQUARENESS, -1, 1);
    const halfWidth = mix(column.topHalfWidth, column.bottomHalfWidth, (down + 1) / 2);
    const reach = disc.radius + ringWobble(angle, disc.seed) * disc.scale;
    const x = mix(column.x + across * halfWidth, disc.x + reach * Math.sin(angle), turn);
    const y = mix(column.y + down * column.halfHeight, disc.y - reach * Math.cos(angle), turn);
    return `${x.toFixed(1)} ${y.toFixed(1)}`;
  });
  return `M${points.join("L")}Z`;
}

/** The trunk at `progress` (0 standing at the side, 1 facing us in the middle). */
export function trunkFrame(progress: number, trunk: TrunkOutline, disc: Disc) {
  const turn = ease((progress - TURNS) / (1 - TURNS));
  return {
    d: outline(turn, columnAt(ease(progress / ARRIVES), trunk, disc), disc),
    // Green trunk to pale cut wood.
    fill: `color-mix(in srgb, var(--surface) ${Math.round(turn * 100)}%, var(--accent))`,
    opacity: mix(trunk.opacity, 1, ease(progress / TURNS)),
    turn,
  };
}
