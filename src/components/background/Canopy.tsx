"use client";

/**
 * What grows on the framing branches: green leaves in spring and summer,
 * turning ones that drop in autumn, and bare snowy twigs in winter.
 */

import { motion, useTransform, type MotionValue } from "framer-motion";
import type { Season } from "./season";

/** Scattered canopy leaves; fixed positions so every render matches. */
const LEAVES = Array.from({ length: 56 }, (_, i) => ({
  x: (i * 47) % 188,
  y: (i * 29) % 150,
  angle: (i * 41) % 180,
}));

/** The canopy thins one group at a time; the last group never falls. */
const GROUPS = [0, 1, 2, 3];
const FALLING_GROUPS = GROUPS.length - 1;

const TWIGS = "M96 199Q120 160 118 130M130 186Q160 196 184 186M84 428Q96 396 90 372M110 405Q136 408 150 396M30 90Q80 70 120 20M70 72Q74 46 62 22";

type Depth = MotionValue<number>;

/** Every fourth leaf, so a group that drops thins the whole canopy evenly. */
function LeafGroup({ group, turned }: { group: number; turned: boolean }) {
  return LEAVES.map((leaf, i) =>
    i % GROUPS.length === group ? (
      <ellipse
        key={`${leaf.x}-${leaf.y}`}
        data-leaf
        cx={leaf.x}
        cy={leaf.y}
        rx={13}
        ry={6}
        fill={turned ? `var(--leaf-${(i % 3) + 1})` : "var(--accent)"}
        transform={`rotate(${leaf.angle} ${leaf.x} ${leaf.y})`}
      />
    ) : null
  );
}

/** An autumn group that drops away once the day reaches its turn. */
function FallingGroup({ group, depth }: { group: number; depth: Depth }) {
  const opacity = useTransform(depth, (value) => Math.min(1, Math.max(0, 1 - (value * FALLING_GROUPS - group))));
  return (
    <motion.g style={{ opacity }}>
      <LeafGroup group={group} turned />
    </motion.g>
  );
}

/** Winter's bare twigs, with snow lying along them and the main branches. */
function BareTwigs({ branches }: { branches: string }) {
  return (
    <g fill="none" strokeLinecap="round">
      <path d={TWIGS} stroke="var(--accent)" strokeWidth={3} opacity={0.65} />
      <path data-snow d={branches + TWIGS} transform="translate(0 -3)" stroke="var(--snow)" strokeWidth={2.5} opacity={0.8} />
    </g>
  );
}

/** The season's growth on one side's `branches` (an SVG path). */
export function Canopy({ season, depth, branches }: { season: Season | null; depth: Depth; branches: string }) {
  if (season === "winter") return <BareTwigs branches={branches} />;

  const autumn = season === "autumn";
  return (
    <g opacity={autumn ? 0.8 : 0.55}>
      {GROUPS.map((group) =>
        autumn && group < FALLING_GROUPS ? (
          <FallingGroup key={group} group={group} depth={depth} />
        ) : (
          <LeafGroup key={group} group={group} turned={autumn} />
        )
      )}
    </g>
  );
}
