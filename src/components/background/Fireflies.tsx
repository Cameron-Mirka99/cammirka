"use client";

import { motion, useTransform, type MotionValue } from "framer-motion";

/** Kept to the outer thirds so they are not lost behind page content. */
const FIREFLIES = Array.from({ length: 18 }, (_, i) => ({
  left: i % 2 ? 2 + ((i * 23) % 22) : 76 + ((i * 19) % 22),
  top: 34 + ((i * 31) % 58),
  size: 3 + (i % 3),
  delay: (i % 6) * 0.45,
}));

/** Small warm lights that appear as dusk turns to night. */
export function Fireflies({ progress }: { progress: MotionValue<number> }) {
  const opacity = useTransform(progress, [0.7, 0.95], [0, 1]);

  return (
    <motion.div className="absolute inset-0" style={{ opacity }}>
      {FIREFLIES.map((fly) => (
        <span
          key={`${fly.left}-${fly.top}`}
          className="absolute rounded-full bg-[#e8c26a] motion-safe:animate-pulse"
          style={{
            left: `${fly.left}%`,
            top: `${fly.top}%`,
            width: fly.size,
            height: fly.size,
            animationDelay: `${fly.delay}s`,
          }}
        />
      ))}
    </motion.div>
  );
}
