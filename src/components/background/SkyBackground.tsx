"use client";

import { motion, useTransform } from "framer-motion";
import { useReducedMotion } from "@/lib/hooks/useReducedMotion";
import { Fireflies } from "./Fireflies";
import { Ridges } from "./Ridges";
import { SideTrunks } from "./SideTrunks";
import { SunMoon } from "./SunMoon";
import { Wildlife } from "./Wildlife";
import { SKY_TINTS } from "./skyTimeline";
import { useSkyProgress } from "./useSkyProgress";

/**
 * The site-wide woodland backdrop: a dawn-to-night sky over the base green
 * that follows how far the visitor has scrolled.
 *
 * Fixed behind all content, so it never affects layout, and sized to the
 * largest phone viewport (lvh) so a hiding address bar does not resize it.
 * Strengths live in globals.css so each theme can tune them.
 */
export function SkyBackground() {
  const progress = useSkyProgress();
  const still = useReducedMotion();
  const tint = useTransform(progress, SKY_TINTS.stops, SKY_TINTS.colors);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-lvh overflow-hidden">
      <motion.div
        className="absolute inset-0 opacity-[var(--sky-tint-strength)]"
        style={{ backgroundColor: tint }}
      />
      <div className="absolute inset-0 opacity-[var(--sky-art-strength)]">
        <SunMoon progress={progress} still={still} />
        <SideTrunks />
        <Ridges progress={progress} still={still} />
        <Wildlife progress={progress} still={still} />
        <Fireflies progress={progress} />
      </div>
    </div>
  );
}
