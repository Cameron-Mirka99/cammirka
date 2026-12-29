"use client";

import { motion, useTransform, type MotionValue } from "framer-motion";
import { RIDGE_HEIGHT, RIDGE_WIDTH, ridgePath, snowPath, type RidgeShape } from "./ridgePaths";

type Layer = RidgeShape & {
  opacity: number;
  /** How solid the snow on this ridge is in winter. */
  snowOpacity: number;
  /** CSS variable that a season can set to recolor this ridge. */
  tone: string;
  /** Pixels this ridge rises over the day; nearer ridges move less. */
  rise: number;
};

/** Far to near: the farther ridge is fainter and drifts more. */
const LAYERS: Layer[] = [
  { crest: 190, roll: 46, phase: 0.4, pines: 44, pineHeight: 34, opacity: 0.18, snowOpacity: 0.4, tone: "--ridge-far", rise: 56 },
  { crest: 270, roll: 30, phase: 2.6, pines: 34, pineHeight: 52, opacity: 0.28, snowOpacity: 0.55, tone: "--ridge-middle", rise: 30 },
  { crest: 345, roll: 14, phase: 4.3, pines: 24, pineHeight: 62, opacity: 0.45, snowOpacity: 0.8, tone: "--ridge-near", rise: 0 },
];

type RidgesProps = {
  progress: MotionValue<number>;
  /** Holds the ridges still for visitors who ask for less motion. */
  still: boolean;
  /** How much snow has gathered, or null outside winter. */
  snow: MotionValue<number> | null;
};

/** The snow on one ridge, rebuilt as it deepens. */
function RidgeSnow({ layer, depth }: { layer: Layer; depth: MotionValue<number> }) {
  const d = useTransform(depth, (value) => snowPath(layer, value));
  return <motion.path data-snow d={d} fill="var(--snow)" opacity={layer.snowOpacity} />;
}

/** A single ridge that settles upward into place as the day goes on. */
function Ridge({ layer, progress, still, snow }: RidgesProps & { layer: Layer }) {
  const y = useTransform(progress, (p) => (still ? 0 : layer.rise * (1 - p)));
  return (
    <motion.svg
      viewBox={`0 0 ${RIDGE_WIDTH} ${RIDGE_HEIGHT}`}
      preserveAspectRatio="xMidYMax slice"
      // On screens much wider than tall the artwork outgrows this box; letting
      // it overflow keeps the far treetops from being sliced off flat.
      className="absolute inset-0 h-full w-full overflow-visible"
      style={{ y }}
    >
      <path d={ridgePath(layer)} fill={`var(${layer.tone}, var(--accent))`} opacity={layer.opacity} />
      {snow && <RidgeSnow layer={layer} depth={snow} />}
    </motion.svg>
  );
}

/** Layered treelines along the bottom; very wide screens show them taller. */
export function Ridges({ progress, still, snow }: RidgesProps) {
  return (
    <div className="absolute inset-x-0 bottom-0 h-[min(36svh,420px)]">
      {LAYERS.map((layer) => (
        <Ridge key={layer.phase} layer={layer} progress={progress} still={still} snow={snow} />
      ))}
    </div>
  );
}
