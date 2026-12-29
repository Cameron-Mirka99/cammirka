"use client";

import { motion, useTransform, type MotionValue } from "framer-motion";

/** Progress at which the sun has set, and the width of the hand-over. */
const MOONRISE = 0.8;
const HANDOVER = 0.08;

/** The sun crossing the sky, handing over to a crescent moon at night. */
export function SunMoon({ progress, still }: { progress: MotionValue<number>; still: boolean }) {
  const left = useTransform(progress, (p) => `${still ? 80 : 6 + p * 82}%`);
  // A half sine: low at dawn and night, highest in the middle of the day.
  const top = useTransform(progress, (p) => `${still ? 16 : 40 - Math.sin(p * Math.PI) * 28}%`);
  const moon = useTransform(progress, [MOONRISE - HANDOVER, MOONRISE + HANDOVER], [0, 1]);
  const sun = useTransform(moon, (m) => 1 - m);

  return (
    <motion.div className="absolute h-20 w-20 sm:h-32 sm:w-32" style={{ left, top }}>
      <motion.svg viewBox="-24 -24 48 48" className="absolute inset-0" style={{ opacity: sun }}>
        {/* One disc that fades into its own halo, so the sun glows with no hard rim. */}
        <radialGradient id="sun-glow">
          <stop offset="22%" stopColor="var(--accent-warm)" stopOpacity={1} />
          <stop offset="42%" stopColor="var(--accent-warm)" stopOpacity={0.45} />
          <stop offset="100%" stopColor="var(--accent-warm)" stopOpacity={0} />
        </radialGradient>
        <circle r={24} fill="url(#sun-glow)" />
      </motion.svg>
      {/* Wider viewBox keeps the moon its old size inside the larger sun box. */}
      <motion.svg viewBox="-36 -36 72 72" className="absolute inset-0 text-foreground" style={{ opacity: moon }}>
        <path d="M0-12a12 12 0 1 0 10 18a10 10 0 1 1-10-18Z" fill="currentColor" />
      </motion.svg>
    </motion.div>
  );
}
