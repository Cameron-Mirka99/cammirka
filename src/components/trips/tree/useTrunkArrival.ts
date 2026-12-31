/** Whether the side tree comes over to become the rings, and whether it is there yet. */

"use client";

import { useCallback, useState } from "react";
import { measureFrontTrunk } from "@/components/background/frontTrunk";
import { shouldGrow } from "./useGrowth";

/**
 * `trunk` is where the travelling tree sets off from: null when the growth is
 * not due to play, or the screen is too narrow to show the side trees.
 */
export function useTrunkArrival() {
  const [trunk] = useState(() => (shouldGrow() ? measureFrontTrunk() : null));
  const [hasArrived, setHasArrived] = useState(false);
  const arrive = useCallback(() => setHasArrived(true), []);
  return { trunk, isTravelling: trunk !== null && !hasArrived, arrive };
}
