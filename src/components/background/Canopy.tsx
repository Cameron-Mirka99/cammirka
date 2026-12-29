"use client";

/**
 * What grows on the framing branches: new leaves and buds in spring, full shade
 * in summer, turning leaves that thin out in autumn, and bare snowy twigs in
 * winter.
 */

import { motion, useTransform, type MotionValue } from "framer-motion";
import { BUDS, FOLIAGE, type Leaf } from "./canopyLayout";
import type { Season } from "./season";

/** Small shoots off the main branches, which the clumps of leaves grow from. */
const TWIGS = "M96 199Q120 172 116 140M130 186Q160 204 182 196M84 428Q96 396 90 372M110 405Q136 416 150 408M40 150Q84 130 118 86M72 126Q76 100 62 76M42 138Q22 122 10 98";

/** A pointed leaf, drawn around its own middle. */
const LEAF_PATH = "M-10 0Q-1-8 10 0Q-1 8-10 0Z";

/** Autumn leaves are shared among these groups, and some of the groups drop. */
const GROUPS = [0, 1, 2, 3];
const FALLING_GROUPS = 2;

type Depth = MotionValue<number>;

/** A set of leaves. A clump is mostly one color, with a few of the next. */
function LeafSet({ leaves, colors }: { leaves: Leaf[]; colors: string[] }) {
  return leaves.map((leaf) => (
    <path
      key={`${leaf.cluster}-${leaf.index}`}
      data-leaf
      d={LEAF_PATH}
      fill={colors[(leaf.cluster + (leaf.index % 3 === 0 ? 1 : 0)) % colors.length]}
      // Uneven shades give a clump some depth.
      fillOpacity={leaf.index % 3 === 0 ? 0.65 : 1}
      transform={`translate(${leaf.x} ${leaf.y}) rotate(${leaf.angle}) scale(${leaf.scale})`}
    />
  ));
}

/** An autumn group that drops away as the day goes on. */
function FallingGroup({ group, depth }: { group: number; depth: Depth }) {
  const opacity = useTransform(depth, (value) => Math.min(1, Math.max(0, 1 - (value * FALLING_GROUPS - group))));
  const { leaves, colors } = FOLIAGE.autumn;
  return (
    <motion.g style={{ opacity }}>
      <LeafSet leaves={leaves.filter((leaf) => leaf.index % GROUPS.length === group)} colors={colors} />
    </motion.g>
  );
}

/** Autumn's canopy: every clump thins evenly, and some leaves never fall. */
function AutumnLeaves({ depth }: { depth: Depth }) {
  const { leaves, colors } = FOLIAGE.autumn;
  const clinging = leaves.filter((leaf) => leaf.index % GROUPS.length >= FALLING_GROUPS);
  return (
    <g opacity={0.85}>
      {GROUPS.slice(0, FALLING_GROUPS).map((group) => (
        <FallingGroup key={group} group={group} depth={depth} />
      ))}
      <LeafSet leaves={clinging} colors={colors} />
    </g>
  );
}

/** Spring's thin new leaves, with buds still waiting to open. */
function SpringLeaves() {
  return (
    <g opacity={0.95}>
      <LeafSet {...FOLIAGE.spring} />
      {BUDS.map((bud) => (
        <circle key={`${bud.cluster}-${bud.index}`} data-bud cx={bud.x} cy={bud.y} r={2.6} fill="var(--bud)" />
      ))}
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

/** The season's growth; nothing until the season is known. */
function Growth({ season, depth, branches }: Props) {
  if (season === "spring") return <SpringLeaves />;
  if (season === "autumn") return <AutumnLeaves depth={depth} />;
  if (season === "winter") return <SnowOnTwigs branches={branches} />;
  if (season === null) return null;
  return (
    <g opacity={0.95}>
      <LeafSet {...FOLIAGE.summer} />
    </g>
  );
}

/** The twigs on one side and what the season puts on them. */
export function Canopy(props: Props) {
  return (
    <>
      <path d={TWIGS} fill="none" stroke="var(--accent)" strokeWidth={3} strokeLinecap="round" opacity={0.65} />
      <Growth {...props} />
    </>
  );
}
