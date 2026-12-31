/** Client calls for the /trips route. */

import { authFetchJson, publicFetchJson } from "./client";
import type { Trip, TripInput } from "./types";

export function fetchTrips(): Promise<{ trips: Trip[] }> {
  return publicFetchJson("/trips", { method: "GET" });
}

/** Creates a trip, or updates it when the input carries a slug. Admin only. */
export function saveTrip(input: TripInput): Promise<{ trip: Trip }> {
  return authFetchJson("/trips", { method: "POST", body: JSON.stringify({ ...input, action: "save" }) });
}

/** Removes the trip page. Its photos and tag stay. Admin only. */
export function deleteTrip(slug: string): Promise<{ slug: string }> {
  return authFetchJson("/trips", { method: "POST", body: JSON.stringify({ action: "delete", slug }) });
}
