/**
 * The foliage of a framing tree: where its leaves sit, and how that differs by
 * season. Leaves grow in clumps at the crown and at the ends of branches and
 * twigs, so the trunk and limbs still show between. Coordinates match the
 * 200 x 900 drawing of one trunk column.
 */

/** A clump of foliage: its centre, how far it spreads, and how many leaves. */
export type Cluster = { x: number; y: number; spread: number; leaves: number };

export const CLUSTERS: Cluster[] = [
  // Crown, kept low enough to show below the site header.
  { x: 8, y: 98, spread: 40, leaves: 38 },
  { x: 62, y: 76, spread: 42, leaves: 42 },
  { x: 118, y: 88, spread: 34, leaves: 28 },
  // Upper branch and its twigs.
  { x: 116, y: 142, spread: 28, leaves: 22 },
  { x: 166, y: 160, spread: 36, leaves: 34 },
  { x: 182, y: 198, spread: 22, leaves: 14 },
  // Middle branch.
  { x: 90, y: 372, spread: 24, leaves: 16 },
  { x: 130, y: 386, spread: 34, leaves: 30 },
  { x: 150, y: 410, spread: 20, leaves: 12 },
  // Lowest branch.
  { x: 118, y: 620, spread: 30, leaves: 24 },
];

export type Leaf = {
  x: number;
  y: number;
  angle: number;
  scale: number;
  /** Which clump it belongs to, for coloring a clump mostly alike. */
  cluster: number;
  /** Its place within the clump. */
  index: number;
};

/** How thick a season's clumps are, as multiples of the clumps above. */
export type Growth = { share: number; spread: number; scale: number };

/** The turn, in degrees, that spaces points evenly round a spiral. */
const GOLDEN_ANGLE = 137.5;

/** Spreads one clump's leaves in a spiral, each turned its own way. */
function leavesOf(clump: Cluster, cluster: number, growth: Growth): Leaf[] {
  const count = Math.round(clump.leaves * growth.share);
  return Array.from({ length: count }, (_, index) => {
    const radians = ((index * GOLDEN_ANGLE + cluster * 40) * Math.PI) / 180;
    const distance = clump.spread * growth.spread * Math.sqrt((index + 0.5) / count);
    return {
      // Wider than tall, as foliage hangs. Rounded so server and browser agree.
      x: Math.round((clump.x + Math.cos(radians) * distance * 1.15) * 10) / 10,
      y: Math.round((clump.y + Math.sin(radians) * distance * 0.8) * 10) / 10,
      // Unrelated to the spiral, or a clump reads as a flower.
      angle: (index * 83 + cluster * 29) % 180,
      scale: growth.scale * (0.9 + ((index * 7) % 5) * 0.12),
      cluster,
      index,
    };
  });
}

/** Every leaf on one tree, grown as thickly as `growth` asks. */
function grow(growth: Growth): Leaf[] {
  return CLUSTERS.flatMap((clump, cluster) => leavesOf(clump, cluster, growth));
}

export type Foliage = { leaves: Leaf[]; colors: string[] };

/** Spring is thin and bright, summer thick and deep, autumn turning. */
export const FOLIAGE: Record<"spring" | "summer" | "autumn", Foliage> = {
  spring: {
    leaves: grow({ share: 0.4, spread: 1.05, scale: 0.75 }),
    colors: ["var(--leaf-young-1)", "var(--leaf-young-2)"],
  },
  summer: {
    leaves: grow({ share: 1.7, spread: 1.2, scale: 1.35 }),
    colors: ["var(--leaf-deep-1)", "var(--leaf-deep-2)"],
  },
  autumn: {
    leaves: grow({ share: 1, spread: 1, scale: 1 }),
    colors: ["var(--leaf-1)", "var(--leaf-2)", "var(--leaf-3)"],
  },
};

/** Spring's unopened buds, reaching a little past its leaves. */
export const BUDS: Leaf[] = grow({ share: 0.25, spread: 1.2, scale: 1 });
