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
    <motion.div className="absolute h-14 w-14 sm:h-20 sm:w-20" style={{ left, top }}>
      <motion.svg viewBox="-24 -24 48 48" className="absolute inset-0" style={{ opacity: sun }}>
        <circle r={23} fill="var(--accent-warm)" opacity={0.3} />
        <circle r={13} fill="var(--accent-warm)" />
      </motion.svg>
      <motion.svg viewBox="-24 -24 48 48" className="absolute inset-0 text-foreground" style={{ opacity: moon }}>
        <path d="M0-12a12 12 0 1 0 10 18a10 10 0 1 1-10-18Z" fill="currentColor" />
      </motion.svg>
    </motion.div>
  );
}
