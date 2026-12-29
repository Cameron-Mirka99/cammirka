"use client";

import { nextSeason, type Season } from "./season";

type Props = {
  /** The season on screen, or null before it is known. */
  season: Season | null;
  onChange: (season: Season) => void;
};

/**
 * A button for local development that steps the backdrop through the seasons
 * without reloading. SkyBackground leaves it out of the live site.
 */
export function SeasonToggle({ season, onChange }: Props) {
  if (!season) return null;

  return (
    <button
      type="button"
      onClick={() => onChange(nextSeason(season))}
      className="fixed bottom-4 right-4 z-50 rounded-full border border-border bg-surface px-4 py-2 text-sm capitalize text-foreground shadow-md"
    >
      Season: {season}
    </button>
  );
}
