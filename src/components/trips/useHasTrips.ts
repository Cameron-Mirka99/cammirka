/** Whether the trips page has anything to show, which decides if the header links to it. */

"use client";

import { useTrips } from "@/lib/query/useTrips";
import { startedTrips } from "./tree/treeLayout";

/**
 * True once a trip has started, the same rule the tree uses to show a knot.
 * False while loading or if trips cannot be loaded, so the link never appears
 * and then vanishes.
 */
export function useHasTrips() {
  const { data: trips } = useTrips();
  return Boolean(trips && startedTrips(trips, new Date()).length > 0);
}
