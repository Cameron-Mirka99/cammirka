"use client";

import type { MotionValue } from "framer-motion";
import { FallingParticles } from "./FallingParticles";
import { Fireflies } from "./Fireflies";
import { SeedFluff } from "./SeedFluff";
import type { Season } from "./season";

type Props = {
  season: Season;
  progress: MotionValue<number>;
  /** Holds everything in place for visitors who ask for less motion. */
  still: boolean;
};

/**
 * The season's particles, on their own layers so they stay legible. Fireflies
 * are apart from the rest because each theme lights them differently.
 */
export function SeasonParticles({ season, progress, still }: Props) {
  return (
    <>
      <div className="absolute inset-0 opacity-[var(--sky-particle-strength)]">
        {season === "summer" ? (
          <SeedFluff progress={progress} still={still} />
        ) : (
          <FallingParticles season={season} still={still} />
        )}
      </div>
      {season === "summer" && (
        <div className="absolute inset-0 opacity-[var(--firefly-strength)]">
          <Fireflies progress={progress} still={still} />
        </div>
      )}
    </>
  );
}
