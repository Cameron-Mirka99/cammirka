/** Which part of the hero photo stays in view where it gets cropped. */

import type { HeroFocus, Photo, Trip } from "@/lib/api/types";

export const CENTER_FOCUS: HeroFocus = { x: 50, y: 50 };

/** Keeps the focus point in view inside an `object-fit: cover` image. */
export function focusStyle(focus: HeroFocus = CENTER_FOCUS) {
  return { objectPosition: `${focus.x}% ${focus.y}%` };
}

/** The trip's focus point, ignored if its chosen photo is gone and another stands in. */
export function heroStyle(trip: Trip, photo?: Photo) {
  return focusStyle(photo?.key === trip.heroKey ? trip.heroFocus : undefined);
}
