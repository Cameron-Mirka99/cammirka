"use client";

import { motion, useReducedMotion } from "framer-motion";

type GlowEffectProps = {
  className?: string;
  /** Blur radius in pixels. */
  blur?: number;
};

/**
 * Soft blurred gradient halo that slowly drifts between the accent and
 * warm-accent theme colors (motion-primitives "GlowEffect" style). Place it
 * as the first child of a `group relative` wrapper around the element that
 * should glow; the element itself needs an opaque background so the glow
 * only shows around its edge. Brightens when the group is hovered or
 * focused. Drift is skipped for reduced-motion users (the glow stays static).
 */
export function GlowEffect({ className = "", blur = 14 }: GlowEffectProps) {
  const reduced = useReducedMotion();

  return (
    <motion.span
      aria-hidden
      className={`pointer-events-none absolute -inset-1 rounded-full opacity-30 transition-opacity duration-300 group-hover:opacity-70 group-focus-within:opacity-70 ${className}`}
      style={{
        filter: `blur(${blur}px)`,
        backgroundImage:
          "linear-gradient(90deg, var(--accent), var(--accent-warm), var(--accent))",
        backgroundSize: "200% 100%",
      }}
      initial={{ backgroundPosition: "0% 0" }}
      animate={reduced ? undefined : { backgroundPosition: "200% 0" }}
      transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
    />
  );
}
