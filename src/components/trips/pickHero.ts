/** Which photo opens a trip. */

import type { Photo, Trip } from "@/lib/api/types";

/** The chosen hero image, or the first photo when none is chosen or it is gone. */
export function pickHero(trip: Trip, photos?: Photo[]) {
  return photos?.find((photo) => photo.key === trip.heroKey) ?? photos?.[0];
}
