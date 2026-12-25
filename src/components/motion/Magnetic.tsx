"use client";

import type { ReactNode } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";

type MagneticProps = {
  children: ReactNode;
  className?: string;
  /** Fraction of the cursor offset (from center) the element follows. */
  strength?: number;
  /** Max travel in pixels on each axis. */
  maxOffset?: number;
};

/**
 * Element gently pulled toward the cursor while hovered, springing back on
 * leave (motion-primitives "Magnetic" style). Layout is untouched because
 * only a transform changes. Skipped for reduced-motion users.
 */
export function Magnetic({
  children,
  className = "inline-flex",
  strength = 0.35,
  maxOffset = 8,
}: MagneticProps) {
  const reduced = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 300, damping: 20, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 300, damping: 20, mass: 0.4 });

  if (reduced) return <span className={className}>{children}</span>;

  const clamp = (n: number) => Math.max(-maxOffset, Math.min(maxOffset, n));

  return (
    <motion.span
      className={className}
      style={{ x: sx, y: sy }}
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        // Offset from the element's center, scaled down so it only leans.
        x.set(clamp((e.clientX - (rect.left + rect.width / 2)) * strength));
        y.set(clamp((e.clientY - (rect.top + rect.height / 2)) * strength));
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.span>
  );
}
