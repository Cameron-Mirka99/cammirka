import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { HeroPicker } from "./HeroPicker";

vi.mock("@/lib/query/useTrips", () => ({
  useTripPhotos: () => ({ data: [{ key: "public/moose.jpg", url: "moose.jpg" }] }),
}));

function Picker() {
  const [value, setValue] = useState("");
  return <HeroPicker tag="Alaska" value={value} onChange={setValue} />;
}

describe("HeroPicker", () => {
  it("checks the chosen photo, and unchecks it on a second press", async () => {
    const { container } = render(<Picker />);
    const photo = screen.getByRole("button");
    expect(container.querySelector("[data-hero-check]")).toBeNull();

    fireEvent.click(photo);
    expect(photo).toHaveAttribute("aria-pressed", "true");
    expect(container.querySelector("[data-hero-check]")).not.toBeNull();

    fireEvent.click(photo);
    expect(photo).toHaveAttribute("aria-pressed", "false");
    await waitFor(() => expect(container.querySelector("[data-hero-check]")).toBeNull());
  });
});
