import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { TreeView } from "./TreeView";

const fetchTrips = vi.hoisted(() => vi.fn());
const fetchPublicPhotos = vi.hoisted(() => vi.fn());
vi.mock("@/lib/api/trips", () => ({ fetchTrips, saveTrip: vi.fn(), deleteTrip: vi.fn() }));
vi.mock("@/lib/api/photos", () => ({ fetchPublicPhotos }));

const trip = {
  slug: "smokies",
  name: "Smokies",
  place: "Tennessee",
  intro: "",
  abroad: false,
  startDate: "2024-06-04",
  endDate: "2024-06-04",
  tag: "Smokies",
  heroKey: "",
  photoCount: 320,
};

const show = () =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <TreeView />
    </QueryClientProvider>
  );

describe("TreeView", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    fetchTrips.mockResolvedValue({ trips: [trip] });
    fetchPublicPhotos.mockResolvedValue({ photos: [] });
  });

  it("links each knot to its trip and previews it on focus", async () => {
    show();
    const knot = await screen.findByRole("link", { name: "Smokies, June 4, 2024, 320 photos" });
    expect(knot).toHaveAttribute("href", "/trips/smokies");

    fireEvent.focus(knot);
    expect(await screen.findByRole("link", { name: "Open trip" })).toBeInTheDocument();
  });

  it("still shows the tree before the first trip", async () => {
    fetchTrips.mockResolvedValue({ trips: [] });
    show();
    expect(await screen.findByRole("group", { name: /tree rings/i })).toBeInTheDocument();
    expect(screen.getByText(/no trips yet/i)).toBeInTheDocument();
  });
});
