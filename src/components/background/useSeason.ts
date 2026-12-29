"use client";

import { useEffect, useState } from "react";
import { seasonFor, type Season } from "./season";

/**
 * The season for this visit, or null until the page is running in the browser.
 * The pages are built ahead of time, so only the browser knows today's date.
 */
export function useSeason(): Season | null {
  const [season, setSeason] = useState<Season | null>(null);

  useEffect(() => {
    setSeason(seasonFor(new Date(), window.location.search));
  }, []);

  return season;
}
