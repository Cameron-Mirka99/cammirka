"use client";

import type { MotionValue } from "framer-motion";
import { FallingParticles } from "./FallingParticles";
import { Fireflies } from "./Fireflies";
import type { Season } from "./season";

type Props = {
  season: Season;
  progress: MotionValue<number>;
  /** Holds everything in place for visitors who ask for less motion. */
  still: boolean;
};

/**
 * The season's particles: fireflies in summer, falling things otherwise. Each
 * has its own strength, because each theme lights fireflies differently.
 */
export function SeasonParticles({ season, progress, still }: Props) {
  if (season === "summer") {
    return (
      <div className="absolute inset-0 opacity-[var(--firefly-strength)]">
        <Fireflies progress={progress} still={still} />
      </div>
    );
  }

  return (
    <div className="absolute inset-0 opacity-[var(--sky-particle-strength)]">
      <FallingParticles season={season} still={still} />
    </div>
  );
}
