import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import { SeasonToggle } from "./SeasonToggle";
import type { Season } from "./season";

/** The button wired to real state, as the backdrop uses it. */
function Harness() {
  const [season, setSeason] = useState<Season | null>("winter");
  return <SeasonToggle season={season} onChange={setSeason} />;
}

describe("SeasonToggle", () => {
  it("steps through all four seasons and back to the first", () => {
    render(<Harness />);
    const button = screen.getByRole("button");

    for (const next of ["spring", "summer", "autumn", "winter"]) {
      fireEvent.click(button);
      expect(button).toHaveTextContent(`Season: ${next}`);
    }
  });

  it("shows nothing until the season is known", () => {
    render(<SeasonToggle season={null} onChange={() => {}} />);
    expect(screen.queryByRole("button")).toBeNull();
  });
});
