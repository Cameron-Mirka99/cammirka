"use client";

import { motion, useTransform } from "framer-motion";
import { useReducedMotion } from "@/lib/hooks/useReducedMotion";
import { Ground } from "./Ground";
import { Ridges } from "./Ridges";
import { SeasonParticles } from "./SeasonParticles";
import { SeasonToggle } from "./SeasonToggle";
import { SideTrunks } from "./SideTrunks";
import { SunMoon } from "./SunMoon";
import { Wildlife } from "./Wildlife";
import { depthAt } from "./season";
import { SKY_TINT_STOPS, skyTints } from "./skyTimeline";
import { useSeason } from "./useSeason";
import { useSkyProgress } from "./useSkyProgress";

/**
 * The site-wide woodland backdrop: a dawn-to-night sky over the base green
 * that follows how far the visitor has scrolled, dressed for the season. Snow
 * or leaves gather as the day goes on.
 *
 * Fixed behind all content, so it never affects layout, and sized to the
 * largest phone viewport (lvh) so a hiding address bar does not resize it.
 * Strengths live in globals.css so each theme can tune them.
 */
export function SkyBackground() {
  const progress = useSkyProgress();
  const still = useReducedMotion();
  const [season, setSeason] = useSeason();
  const tint = useTransform(progress, SKY_TINT_STOPS, skyTints(season));
  const depth = useTransform(progress, (p) => depthAt(p, still));

  const backdrop = (
    <div aria-hidden="true" data-season={season ?? undefined} className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-lvh overflow-hidden">
      <motion.div
        className="absolute inset-0 opacity-[var(--sky-tint-strength)]"
        style={{ backgroundColor: tint }}
      />
      <div className="absolute inset-0 opacity-[var(--sky-art-strength)]">
        <SunMoon progress={progress} still={still} />
        <SideTrunks season={season} depth={depth} />
        <Ridges progress={progress} still={still} snow={season === "winter" ? depth : null} />
        <Ground season={season} depth={depth} />
        <Wildlife progress={progress} still={still} />
      </div>
      {season && <SeasonParticles season={season} progress={progress} still={still} />}
    </div>
  );

  return (
    <>
      {backdrop}
      {/* Local development only; Next drops it from the production build. */}
      {process.env.NODE_ENV === "development" && <SeasonToggle season={season} onChange={setSeason} />}
    </>
  );
}
