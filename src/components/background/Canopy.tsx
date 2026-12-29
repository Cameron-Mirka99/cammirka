"use client";

/**
 * What grows on the framing branches: clumps of green leaves in spring and
 * summer, turning ones that thin out in autumn, and bare snowy twigs in winter.
 */

import { motion, useTransform, type MotionValue } from "framer-motion";
import { CANOPY_LEAVES, type Leaf } from "./canopyLayout";
import type { Season } from "./season";

/** Small shoots off the main branches, which the clumps of leaves grow from. */
const TWIGS = "M96 199Q120 172 116 140M130 186Q160 204 182 196M84 428Q96 396 90 372M110 405Q136 416 150 408M40 150Q84 130 118 86M72 126Q76 100 62 76M42 138Q22 122 10 98";

/** A pointed leaf, drawn around its own middle. */
const LEAF_PATH = "M-10 0Q-1-8 10 0Q-1 8-10 0Z";

/** Leaves are shared among these groups; autumn drops some of the groups. */
const GROUPS = [0, 1, 2, 3];
const FALLING_GROUPS = 2;

type Depth = MotionValue<number>;

/** A clump is mostly one autumn color, with a few leaves of the next. */
function autumnColor({ cluster, index }: Leaf): string {
  return `var(--leaf-${((cluster + (index % 3 === 0 ? 1 : 0)) % 3) + 1})`;
}

/** Every fourth leaf, so a group that drops thins all the clumps evenly. */
function LeafGroup({ group, turned }: { group: number; turned: boolean }) {
  return CANOPY_LEAVES.filter((leaf) => leaf.index % GROUPS.length === group).map((leaf) => (
    <path
      key={`${leaf.cluster}-${leaf.index}`}
      data-leaf
      d={LEAF_PATH}
      fill={turned ? autumnColor(leaf) : "var(--accent)"}
      // Uneven shades give a clump some depth.
      fillOpacity={leaf.index % 3 === 0 ? 0.65 : 1}
      transform={`translate(${leaf.x} ${leaf.y}) rotate(${leaf.angle}) scale(${leaf.scale})`}
    />
  ));
}

/** An autumn group that drops away as the day goes on. */
function FallingGroup({ group, depth }: { group: number; depth: Depth }) {
  const opacity = useTransform(depth, (value) => Math.min(1, Math.max(0, 1 - (value * FALLING_GROUPS - group))));
  return (
    <motion.g style={{ opacity }}>
      <LeafGroup group={group} turned />
    </motion.g>
  );
}

/** The foliage, thinning with `depth` in autumn. */
function Leaves({ autumn, depth }: { autumn: boolean; depth: Depth }) {
  return (
    <g opacity={autumn ? 0.85 : 0.7}>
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

/** Winter's snow, lying along the twigs and the main branches. */
function SnowOnTwigs({ branches }: { branches: string }) {
  return (
    <path data-snow d={branches + TWIGS} transform="translate(0 -3)" fill="none" stroke="var(--snow)" strokeWidth={2.5} strokeLinecap="round" opacity={0.8} />
  );
}

type Props = {
  season: Season | null;
  depth: Depth;
  /** The main branches on this side, as an SVG path. */
  branches: string;
};

/** The twigs on one side and the season's growth on them. */
export function Canopy({ season, depth, branches }: Props) {
  return (
    <>
      <path d={TWIGS} fill="none" stroke="var(--accent)" strokeWidth={3} strokeLinecap="round" opacity={0.65} />
      {season === "winter" ? <SnowOnTwigs branches={branches} /> : <Leaves autumn={season === "autumn"} depth={depth} />}
    </>
  );
}
