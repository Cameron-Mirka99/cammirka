/**
 * What falls through the sky: snow in winter, leaves in autumn, petals and a
 * few maple seeds in spring. Movement is plain CSS (see globals.css), so it
 * costs no React renders and follows the theme's colors.
 */

import type { CSSProperties, ReactNode } from "react";
import { scatter, type Placement } from "./particleLayout";
import { FLAKE, LEAF, PETAL, SEED } from "./particleShapes";
import type { Season } from "./season";

type FallKind = {
  name: "snow" | "leaf" | "petal" | "seed";
  shape: ReactNode;
  count: number;
  phoneCount: number;
  /** Smallest size in pixels, and how much each variant adds. */
  size: [base: number, step: number];
  /** Fastest time to cross the screen. */
  seconds: number;
  /** How far it swings sideways, in pixels. */
  sway: number;
  colors: string[];
  /** CSS class and duration that turn it as it falls. */
  turn?: { className: string; seconds: number };
};

const LEAF_COLORS = ["var(--leaf-1)", "var(--leaf-2)", "var(--leaf-3)"];
const PETAL_COLORS = ["var(--petal-1)", "var(--petal-2)", "var(--petal-3)"];
const SEED_COLORS = ["var(--seed-1)", "var(--seed-2)"];

const SNOW: FallKind = { name: "snow", shape: FLAKE, count: 70, phoneCount: 30, size: [3, 1.5], seconds: 14, sway: 26, colors: ["var(--snow)"] };
const LEAVES: FallKind = { name: "leaf", shape: LEAF, count: 26, phoneCount: 11, size: [13, 3], seconds: 15, sway: 70, colors: LEAF_COLORS, turn: { className: "sky-flip", seconds: 5 } };
const PETALS: FallKind = { name: "petal", shape: PETAL, count: 26, phoneCount: 11, size: [10, 2], seconds: 17, sway: 45, colors: PETAL_COLORS, turn: { className: "sky-flip", seconds: 6 } };
const SEEDS: FallKind = { name: "seed", shape: SEED, count: 6, phoneCount: 3, size: [22, 2], seconds: 11, sway: 18, colors: SEED_COLORS, turn: { className: "sky-spin", seconds: 0.9 } };

/** Summer has nothing falling; it floats and glows instead. */
const KINDS: Record<Season, FallKind[]> = {
  winter: [SNOW],
  autumn: [LEAVES],
  spring: [PETALS, SEEDS],
  summer: [],
};

/** Where a particle starts, and how long its trip takes. */
function pathStyle(kind: FallKind, spot: Placement, still: boolean): CSSProperties {
  if (still) return { left: `${spot.left}%`, top: `${spot.top}%` };
  return {
    left: `${spot.left}%`,
    top: 0,
    animationDuration: `${kind.seconds + spot.variant * 3}s`,
    animationDelay: `-${spot.head}s`,
    // Alternate particles swing opposite ways.
    "--sway": `${spot.variant % 2 ? kind.sway : -kind.sway}px`,
  } as CSSProperties;
}

/** Size, color and turning of the shape itself. */
function shapeStyle(kind: FallKind, spot: Placement, still: boolean): CSSProperties {
  const size = kind.size[0] + spot.variant * kind.size[1];
  const look: CSSProperties = { width: size, height: size, color: kind.colors[spot.variant % kind.colors.length] };
  // A still particle is left at a tilt, as if caught mid-fall.
  if (still) return { ...look, rotate: `${spot.left * 3.6}deg` };
  return { ...look, animationDuration: kind.turn && `${kind.turn.seconds + spot.variant * 0.4}s` };
}

/** One falling particle: the outer element travels, the inner one turns. */
function Particle({ kind, spot, still }: { kind: FallKind; spot: Placement; still: boolean }) {
  return (
    <span
      data-particle={kind.name}
      className={`absolute ${still ? "" : "sky-fall"} ${spot.hiddenOnPhone ? "max-sm:hidden" : ""}`}
      style={pathStyle(kind, spot, still)}
    >
      <span
        className={`block ${still ? "" : (kind.turn?.className ?? "")}`}
        style={shapeStyle(kind, spot, still)}
      >
        {kind.shape}
      </span>
    </span>
  );
}

/** Everything falling in this season; reduced motion shows half, held still. */
export function FallingParticles({ season, still }: { season: Season; still: boolean }) {
  return KINDS[season].map((kind) => {
    const share = still ? 0.5 : 1;
    const spots = scatter(Math.round(kind.count * share), Math.round(kind.phoneCount * share));
    return spots.map((spot, i) => <Particle key={`${kind.name}-${i}`} kind={kind} spot={spot} still={still} />);
  });
}
