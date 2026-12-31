/** Marks trip data out of date after anything that changes which photos a trip holds. */

import type { QueryClient } from "@tanstack/react-query";
import { queryKeys } from "./keys";

/**
 * A trip is made of whatever photos carry its tag, so tagging, uploading,
 * moving or deleting photos changes its gallery and its photo count.
 */
export function refreshTrips(client: QueryClient) {
  client.invalidateQueries({ queryKey: queryKeys.allTripPhotos });
  client.invalidateQueries({ queryKey: queryKeys.trips });
}
