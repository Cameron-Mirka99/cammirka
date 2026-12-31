import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { TripView } from "./TripView";

const fetchTrips = vi.hoisted(() => vi.fn());
const fetchPublicPhotos = vi.hoisted(() => vi.fn());
vi.mock("@/lib/api/trips", () => ({ fetchTrips, saveTrip: vi.fn(), deleteTrip: vi.fn() }));
vi.mock("@/lib/api/photos", () => ({ fetchPublicPhotos }));
// The real card and viewer need browser observers that jsdom does not have.
vi.mock("@/components/gallery/PhotoCard", () => ({
  PhotoCard: ({ photo }: { photo: { key: string } }) => <span>{photo.key}</span>,
}));
vi.mock("@/components/viewer/PhotoViewerDialog", () => ({ PhotoViewerDialog: () => null }));
vi.mock("@/components/motion/TextEffect", () => ({ TextEffect: ({ text }: { text: string }) => <h1>{text}</h1> }));

const trip = {
  slug: "alaska",
  name: "Alaska",
  place: "Denali",
  intro: "Two weeks north.",
  abroad: false,
  startDate: "2029-07-03",
  endDate: "2029-07-03",
  tag: "Alaska",
  heroKey: "",
};

const show = (slug: string) =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <TripView slug={slug} />
    </QueryClientProvider>
  );

describe("TripView", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    fetchTrips.mockResolvedValue({ trips: [trip] });
    fetchPublicPhotos.mockResolvedValue({ photos: [{ key: "moose", url: "moose.jpg" }] });
  });

  it("shows the trip and asks for its photos in capture order", async () => {
    show("alaska");
    expect(await screen.findByText("moose")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Alaska" })).toBeInTheDocument();
    expect(screen.getByText("Two weeks north.")).toBeInTheDocument();
    expect(fetchPublicPhotos).toHaveBeenCalledWith({ tag: "Alaska", sort: "captured", limit: 500 });
  });

  it("says so when the address matches no trip", async () => {
    show("mars");
    expect(await screen.findByText("There is no trip at this address.")).toBeInTheDocument();
    expect(fetchPublicPhotos).not.toHaveBeenCalled();
  });
});
