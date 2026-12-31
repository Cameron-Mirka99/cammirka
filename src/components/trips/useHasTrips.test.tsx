import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useHasTrips } from "./useHasTrips";

const fetchTrips = vi.hoisted(() => vi.fn());
vi.mock("@/lib/api/trips", () => ({ fetchTrips, saveTrip: vi.fn(), deleteTrip: vi.fn() }));

/** Runs the hook against these trips and waits for them to load. */
async function hasTripsFor(...startDates: string[]) {
  fetchTrips.mockResolvedValue({ trips: startDates.map((startDate) => ({ startDate })) });
  const client = new QueryClient();
  const { result } = renderHook(() => useHasTrips(), {
    wrapper: ({ children }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>,
  });
  await waitFor(() => expect(client.isFetching()).toBe(0));
  return result.current;
}

describe("useHasTrips", () => {
  beforeEach(() => vi.resetAllMocks());

  it("is true once a trip has started", async () => {
    expect(await hasTripsFor("2025-06-01")).toBe(true);
  });

  it("is false with no trips, or only planned ones", async () => {
    expect(await hasTripsFor()).toBe(false);
    expect(await hasTripsFor("2999-01-01")).toBe(false);
  });
});
