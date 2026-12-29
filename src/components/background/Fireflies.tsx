"use client";

import type { CSSProperties } from "react";
import { motion, useTransform, type MotionValue } from "framer-motion";

/** Dusk, over which the fireflies come out. */
const COME_OUT = [0.55, 0.75];

/** Kept to the outer thirds so they are not lost behind page content. */
const FIREFLIES = Array.from({ length: 18 }, (_, i) => ({
  left: i % 2 ? 2 + ((i * 23) % 22) : 76 + ((i * 19) % 22),
  top: 34 + ((i * 31) % 58),
  size: 4 + (i % 3),
  /** Seconds between one flash and the next. */
  cycle: 3.5 + (i % 5) * 0.7,
  head: (i * 1.3) % 6,
}));

/**
 * Lights that each flash while swooping in a J, as Ohio's common firefly does.
 * The path and flash are the `sky-flash` animation in globals.css.
 */
function Firefly({ fly, mirrored, still }: { fly: (typeof FIREFLIES)[number]; mirrored: boolean; still: boolean }) {
  return (
    <span
      data-particle="firefly"
      className={`absolute rounded-full bg-[var(--firefly)] shadow-[0_0_10px_4px_color-mix(in_srgb,var(--firefly)_var(--firefly-glow),transparent)] ${still ? "" : "sky-flash"}`}
      style={{
        left: `${fly.left}%`,
        top: `${fly.top}%`,
        width: fly.size,
        height: fly.size,
        animationDuration: `${fly.cycle}s`,
        animationDelay: `-${fly.head}s`,
        "--dir": mirrored ? -1 : 1,
      } as CSSProperties}
    />
  );
}

/** Summer's evening lights; reduced motion leaves them glowing in place. */
export function Fireflies({ progress, still }: { progress: MotionValue<number>; still: boolean }) {
  const opacity = useTransform(progress, COME_OUT, [0, 1]);

  return (
    <motion.div className="absolute inset-0" style={{ opacity }}>
      {FIREFLIES.map((fly, i) => (
        <Firefly key={`${fly.left}-${fly.top}`} fly={fly} mirrored={i % 2 === 0} still={still} />
      ))}
    </motion.div>
  );
}
