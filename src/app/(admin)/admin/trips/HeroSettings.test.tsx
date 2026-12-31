import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import type { TripInput } from "@/lib/api/types";
import { HeroSettings } from "./HeroSettings";

vi.mock("@/lib/query/useTrips", () => ({
  useTripPhotos: () => ({
    data: [
      { key: "public/feet.jpg", url: "feet.jpg" },
      { key: "public/moose.jpg", url: "moose.jpg" },
    ],
  }),
}));

type Hero = Pick<TripInput, "heroKey" | "heroFocus">;
const saved = vi.fn();
const lastSaved = (): Hero => saved.mock.lastCall![0];

function Settings() {
  const [hero, setHero] = useState<Hero>({ heroKey: "" });
  const change = (next: Hero) => {
    saved(next);
    setHero(next);
  };
  return <HeroSettings tag="Alaska" heroKey={hero.heroKey} focus={hero.heroFocus} onChange={change} />;
}

const target = () => screen.getByRole("button", { name: /^Banner focus point/ });

/** Renders with the photo box at a known place and size. */
function show() {
  const view = render(<Settings />);
  target().getBoundingClientRect = () => ({ left: 100, top: 50, width: 400, height: 200 }) as DOMRect;
  return view;
}

describe("HeroSettings", () => {
  it("saves the clicked point with its photo and previews the crop", () => {
    const { container } = show();
    fireEvent.click(target(), { detail: 1, clientX: 200, clientY: 90 });
    expect(lastSaved()).toEqual({ heroKey: "public/feet.jpg", heroFocus: { x: 25, y: 20 } });
    for (const preview of container.querySelectorAll<HTMLImageElement>("[data-preview]")) {
      expect(preview.style.objectPosition).toBe("25% 20%");
    }
  });

  it("moves the point with the arrow keys, not past the edge", () => {
    show();
    fireEvent.click(target(), { detail: 1, clientX: 100, clientY: 250 });
    fireEvent.keyDown(target(), { key: "ArrowLeft" });
    fireEvent.keyDown(target(), { key: "ArrowUp" });
    expect(lastSaved().heroFocus).toEqual({ x: 0, y: 95 });
  });

  it("ignores a click with no position", () => {
    show();
    fireEvent.click(target());
    expect(saved).not.toHaveBeenCalled();
  });

  it("starts another photo from its center", () => {
    show();
    fireEvent.click(target(), { detail: 1, clientX: 200, clientY: 90 });
    fireEvent.click(screen.getByRole("button", { name: "moose" }));
    expect(lastSaved()).toEqual({ heroKey: "public/moose.jpg", heroFocus: undefined });
  });
});
