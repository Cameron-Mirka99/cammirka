import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import AdminTripsPage from "./page";

const api = vi.hoisted(() => ({ fetchTrips: vi.fn(), saveTrip: vi.fn(), deleteTrip: vi.fn() }));
vi.mock("@/lib/api/trips", () => api);
const fetchPublicTags = vi.hoisted(() => vi.fn());
vi.mock("@/lib/api/tags", () => ({ fetchPublicTags }));

const trip = {
  slug: "alaska",
  name: "Alaska",
  place: "Denali",
  intro: "",
  abroad: false,
  startDate: "2029-07-03",
  endDate: "2029-07-18",
  tag: "Alaska",
  heroKey: "",
};

const show = () =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <AdminTripsPage />
    </QueryClientProvider>
  );

describe("AdminTripsPage", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    api.fetchTrips.mockResolvedValue({ trips: [] });
    api.saveTrip.mockResolvedValue({ trip });
    fetchPublicTags.mockResolvedValue({ tags: [] });
  });

  it("saves a new trip and returns to the list", async () => {
    show();
    await userEvent.click(screen.getByRole("button", { name: "New trip" }));
    await userEvent.type(screen.getByLabelText("Trip name"), "Alaska");
    await userEvent.type(screen.getByLabelText("Place"), "Denali");
    await userEvent.type(screen.getByLabelText("First day"), "2029-07-03");
    await userEvent.click(screen.getByRole("button", { name: "Save trip" }));

    expect(api.saveTrip.mock.calls[0][0]).toMatchObject({ name: "Alaska", place: "Denali", startDate: "2029-07-03" });
    expect(await screen.findByRole("button", { name: "New trip" })).toBeInTheDocument();
  });

  it("warns about a trip whose tag is gone and asks before deleting it", async () => {
    api.fetchTrips.mockResolvedValue({ trips: [trip] });
    window.confirm = vi.fn().mockReturnValue(false);
    show();

    expect(await screen.findByText(/is missing/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Delete" }));
    expect(window.confirm).toHaveBeenCalled();
    expect(api.deleteTrip).not.toHaveBeenCalled();
  });
});
