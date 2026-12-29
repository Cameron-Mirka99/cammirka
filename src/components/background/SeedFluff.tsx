"use client";

import type { CSSProperties } from "react";
import { motion, useTransform, type MotionValue } from "framer-motion";
import { scatter, type Placement } from "./particleLayout";
import { FLUFF } from "./particleShapes";

/** The part of the day over which the breeze dies and the fluff fades. */
const FADE_OUT = [0.6, 0.8];

/** Drifting fluff crosses the screen; still fluff is scattered over it. */
function pathStyle(spot: Placement, still: boolean): CSSProperties {
  if (still) return { left: `${spot.left}%`, top: `${spot.top}%` };
  const seconds = 26 + spot.variant * 6;
  return {
    left: 0,
    // Kept low enough that the climb does not take it off the top at once.
    top: `${20 + spot.top * 0.8}%`,
    animationDuration: `${seconds}s`,
    // Spread along the whole crossing, or they would all enter from the left.
    animationDelay: `-${(spot.left / 100) * seconds}s`,
  };
}

/** One tuft of thistle down, bobbing as it travels. */
function Tuft({ spot, still }: { spot: Placement; still: boolean }) {
  const size = 14 + spot.variant * 4;
  return (
    <span
      data-particle="fluff"
      className={`absolute ${still ? "" : "sky-drift"} ${spot.hiddenOnPhone ? "max-sm:hidden" : ""}`}
      style={pathStyle(spot, still)}
    >
      <span
        className={`block text-[var(--fluff)] ${still ? "" : "sky-bob"}`}
        style={{ width: size, height: size, animationDelay: `-${spot.head}s` }}
      >
        {FLUFF}
      </span>
    </span>
  );
}

/** Summer's daytime breeze, which gives way to fireflies at dusk. */
export function SeedFluff({ progress, still }: { progress: MotionValue<number>; still: boolean }) {
  const opacity = useTransform(progress, FADE_OUT, [1, 0]);
  return (
    <motion.div className="absolute inset-0" style={{ opacity }}>
      {scatter(still ? 8 : 16, still ? 4 : 7).map((spot, i) => (
        <Tuft key={i} spot={spot} still={still} />
      ))}
    </motion.div>
  );
}
