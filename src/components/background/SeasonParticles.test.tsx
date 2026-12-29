import { render } from "@testing-library/react";
import { motionValue } from "framer-motion";
import { describe, expect, it } from "vitest";
import { SeasonParticles } from "./SeasonParticles";
import type { Season } from "./season";

/** Renders one season's particles at noon. */
function show(season: Season, still = false) {
  return render(<SeasonParticles season={season} progress={motionValue(0.5)} still={still} />).container;
}

/** The distinct kinds of particle on screen, in a stable order. */
function kinds(container: HTMLElement) {
  const found = [...container.querySelectorAll("[data-particle]")].map((el) => el.getAttribute("data-particle"));
  return [...new Set(found)].sort();
}

describe("SeasonParticles", () => {
  it.each<[Season, string[]]>([
    ["winter", ["snow"]],
    ["spring", ["petal", "seed"]],
    ["summer", ["firefly", "fluff"]],
    ["autumn", ["leaf"]],
  ])("shows %s with its own particles", (season, expected) => {
    expect(kinds(show(season))).toEqual(expected);
  });

  it.each<Season>(["winter", "spring", "summer", "autumn"])("animates nothing in %s for reduced motion", (season) => {
    const animated = ".sky-fall, .sky-flip, .sky-spin, .sky-drift, .sky-bob, .sky-flash";
    expect(show(season, true).querySelector(animated)).toBeNull();
    expect(show(season, false).querySelector(animated)).not.toBeNull();
  });

  it("leaves some falling particles off phones", () => {
    const flakes = [...show("winter").querySelectorAll("[data-particle]")];
    const onPhone = flakes.filter((el) => !el.classList.contains("max-sm:hidden"));
    expect(onPhone.length).toBeGreaterThan(0);
    expect(onPhone.length).toBeLessThan(flakes.length);
  });
});
