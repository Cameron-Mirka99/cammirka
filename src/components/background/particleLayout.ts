/**
 * Where and when each background particle appears. Fixed formulas rather than
 * random numbers, so every render places them the same way.
 */

export type Placement = {
  /** Percent of the screen width. */
  left: number;
  /** Percent of the screen height, for particles that are not moving. */
  top: number;
  /** A small repeating number for varying size, color and speed. */
  variant: number;
  /** Seconds into its cycle a particle starts, so they do not move as one. */
  head: number;
  /** Left out on phones, where the full count would crowd the text. */
  hiddenOnPhone: boolean;
};

/**
 * Spreads `count` particles over the screen.
 *
 * @param count how many to place.
 * @param phoneCount how many of those stay on a phone.
 */
export function scatter(count: number, phoneCount: number): Placement[] {
  return Array.from({ length: count }, (_, i) => ({
    // Two unrelated steps (the "R2" sequence) fill the screen evenly at any
    // count without the particles lining up in rows.
    left: (i * 75.488) % 100,
    top: (i * 56.984 + 7) % 96,
    variant: i % 4,
    head: (i * 2.39) % 17,
    hiddenOnPhone: i >= phoneCount,
  }));
}
