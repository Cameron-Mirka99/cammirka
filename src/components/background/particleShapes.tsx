/**
 * Outlines of the things that float past. Each fills its container and takes
 * the current text color.
 */

/** A round snowflake. */
export const FLAKE = <span className="block h-full w-full rounded-full bg-current" />;

/** A pointed autumn leaf. */
export const LEAF = (
  <svg viewBox="-12 -12 24 24" fill="currentColor" className="h-full w-full">
    <path d="M-11 0Q0-11 11 0Q0 11-11 0Z" />
  </svg>
);

/** A dogwood petal, notched at its outer end. */
export const PETAL = (
  <svg viewBox="-12 -12 24 24" fill="currentColor" className="h-full w-full">
    <path d="M0 11C-14 2-11-12-3-11L0-7L3-11C11-12 14 2 0 11Z" />
  </svg>
);

/** A maple seed: the nut and its single wing. */
export const SEED = (
  <svg viewBox="-24 -24 48 48" fill="currentColor" className="h-full w-full">
    <circle r={4} />
    <path d="M1-2Q14-12 23-3Q13 6 1 2Z" opacity={0.6} />
    <path d="M1-2Q14-12 23-3" fill="none" stroke="currentColor" />
  </svg>
);

/** Thistle down: fine filaments over a small seed. */
export const FLUFF = (
  <svg viewBox="-12 -12 24 24" fill="none" stroke="currentColor" strokeWidth={0.8} className="h-full w-full">
    <path d="M0 0L-11 0M0 0L-10-5M0 0L-7-9M0 0L-3-11M0 0L1-11M0 0L5-10M0 0L9-7M0 0L11-2M0 0L0 5" />
    <ellipse cy={7} rx={1.2} ry={2.6} fill="currentColor" />
  </svg>
);
