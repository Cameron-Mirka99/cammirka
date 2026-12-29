/**
 * Outlines of the things that fall. Each fills its container and takes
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

/** A maple seed: the nut and its single wing. */
export const SEED = (
  <svg viewBox="-24 -24 48 48" fill="currentColor" className="h-full w-full">
    <circle r={4} />
    <path d="M1-2Q14-12 23-3Q13 6 1 2Z" opacity={0.6} />
    <path d="M1-2Q14-12 23-3" fill="none" stroke="currentColor" />
  </svg>
);
