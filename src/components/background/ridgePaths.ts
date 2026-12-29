/**
 * Builds the outlines of the pine-covered ridgelines. Generated rather than
 * hand-drawn, and deterministic so server and browser render the same shape.
 */

export const RIDGE_WIDTH = 1440;
export const RIDGE_HEIGHT = 400;

export type RidgeShape = {
  /** Average height of the crest, measured from the top of the drawing. */
  crest: number;
  /** How far the crest rolls above and below that average. */
  roll: number;
  /** Offsets the roll so ridges do not line up with each other. */
  phase: number;
  pines: number;
  /** Shortest pine; heights vary upward from here. */
  pineHeight: number;
};

/** Crest height at a horizontal position. */
function crestAt(x: number, { crest, roll, phase }: RidgeShape): number {
  return crest - roll * Math.sin((x / RIDGE_WIDTH) * Math.PI * 3 + phase);
}

/** The rolling hill, filled down to the bottom edge. */
function hillPath(shape: RidgeShape): string {
  const points: string[] = [];
  for (let x = 0; x <= RIDGE_WIDTH; x += 40) {
    points.push(`${x} ${crestAt(x, shape).toFixed(1)}`);
  }
  return `M${points.join("L")}L${RIDGE_WIDTH} ${RIDGE_HEIGHT}L0 ${RIDGE_HEIGHT}Z`;
}

/** Where each pine on a ridge stands, and how tall it is. */
function pinesOf(shape: RidgeShape) {
  const spacing = RIDGE_WIDTH / shape.pines;
  return Array.from({ length: shape.pines }, (_, i) => {
    // Fixed "random" jitter keeps the tree line from looking like a fence.
    const x = i * spacing + ((i * 37) % 29);
    const height = shape.pineHeight + ((i * 53) % 34);
    return { x, base: crestAt(x, shape) + 8, height };
  });
}

/** A closed outline through points given as [dx, dy] shares of a pine's height. */
function outline(x: number, base: number, height: number, shares: [number, number][]): string {
  const points = shares.map(
    ([dx, dy]) => `${(x + dx * height).toFixed(1)} ${(base + dy * height).toFixed(1)}`
  );
  return `M${points.join("L")}Z`;
}

/** A three-tier pine whose trunk base sits at (x, base). */
function pinePath(x: number, base: number, height: number): string {
  const tiers: [number, number][] = [
    [0, -1], [0.13, -0.68], [0.07, -0.68], [0.2, -0.38], [0.11, -0.38], [0.27, 0],
    [-0.27, 0], [-0.11, -0.38], [-0.2, -0.38], [-0.07, -0.68], [-0.13, -0.68],
  ];
  return outline(x, base, height, tiers);
}

/** One ridge and its pines as a single path, so overlaps do not darken. */
export function ridgePath(shape: RidgeShape): string {
  const pines = pinesOf(shape).map(({ x, base, height }) => pinePath(x, base, height));
  return hillPath(shape) + pines.join("");
}

/** Snow resting on the tip of one pine. */
function snowCap(x: number, base: number, height: number): string {
  return outline(x, base, height, [[0, -1], [0.13, -0.68], [0.03, -0.75], [-0.03, -0.66], [-0.13, -0.68]]);
}

/** A band of snow lying along the hill's crest, thicker as `depth` (0-1) grows. */
function crestSnow(shape: RidgeShape, depth: number): string {
  const top: string[] = [];
  const under: string[] = [];
  for (let x = 0; x <= RIDGE_WIDTH; x += 40) {
    const y = crestAt(x, shape);
    // The lower edge wavers so the band reads as drifts rather than a stripe.
    const thickness = 4 + depth * (12 + 6 * Math.sin(x / 71));
    top.push(`${x} ${y.toFixed(1)}`);
    under.unshift(`${x} ${(y + thickness).toFixed(1)}`);
  }
  return `M${top.join("L")}L${under.join("L")}Z`;
}

/** All the snow on one ridge. */
export function snowPath(shape: RidgeShape, depth: number): string {
  const caps = pinesOf(shape).map(({ x, base, height }) => snowCap(x, base, height));
  return caps.join("") + crestSnow(shape, depth);
}
