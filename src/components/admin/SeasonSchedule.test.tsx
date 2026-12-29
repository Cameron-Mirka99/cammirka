import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SeasonSchedule } from "./SeasonSchedule";

describe("SeasonSchedule", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 11, 29));
  });
  afterEach(() => vi.useRealTimers());

  it("shows the current season, the wait, and every change date", () => {
    render(<SeasonSchedule />);

    const section = screen.getByRole("region", { name: "Site seasons" });
    expect(section).toHaveTextContent("Now: Winter. Spring starts in 62 days.");
    expect(screen.getAllByRole("listitem").map((li) => li.textContent)).toEqual([
      "Spring startsMar 1, 2027",
      "Summer startsJun 1, 2027",
      "Autumn startsSep 1, 2027",
      "Winter startsDec 1, 2027",
    ]);
  });
});
