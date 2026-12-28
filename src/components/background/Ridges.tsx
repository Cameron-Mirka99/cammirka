"use client";

import { motion, useTransform, type MotionValue } from "framer-motion";
import { RIDGE_HEIGHT, RIDGE_WIDTH, ridgePath, type RidgeShape } from "./ridgePaths";

type Layer = RidgeShape & {
  opacity: number;
  /** Pixels this ridge rises over the day; nearer ridges move less. */
  rise: number;
};

/** Far to near: the farther ridge is fainter and drifts more. */
const LAYERS: Layer[] = [
  { crest: 190, roll: 46, phase: 0.4, pines: 44, pineHeight: 34, opacity: 0.18, rise: 56 },
  { crest: 270, roll: 30, phase: 2.6, pines: 34, pineHeight: 52, opacity: 0.28, rise: 30 },
  { crest: 345, roll: 14, phase: 4.3, pines: 24, pineHeight: 62, opacity: 0.45, rise: 0 },
];

type RidgesProps = {
  progress: MotionValue<number>;
  /** Holds the ridges still for visitors who ask for less motion. */
  still: boolean;
};

/** A single ridge that settles upward into place as the day goes on. */
function Ridge({ layer, progress, still }: RidgesProps & { layer: Layer }) {
  const y = useTransform(progress, (p) => (still ? 0 : layer.rise * (1 - p)));
  return (
    <motion.svg
      viewBox={`0 0 ${RIDGE_WIDTH} ${RIDGE_HEIGHT}`}
      preserveAspectRatio="xMidYMax slice"
      className="absolute inset-0 h-full w-full"
      style={{ y }}
    >
      <path d={ridgePath(layer)} fill="var(--accent)" opacity={layer.opacity} />
    </motion.svg>
  );
}

/** Layered treelines along the bottom, capped at about a third of the screen. */
export function Ridges({ progress, still }: RidgesProps) {
  return (
    <div className="absolute inset-x-0 bottom-0 h-[min(36svh,420px)]">
      {LAYERS.map((layer) => (
        <Ridge key={layer.phase} layer={layer} progress={progress} still={still} />
      ))}
    </div>
  );
}
