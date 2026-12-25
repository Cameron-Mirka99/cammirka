/**
 * Pure geometry/DOM helpers for the thumbnail <-> lightbox morph.
 * Kept separate from the hook so the math is easy to read and reuse.
 */

export type Rect = { left: number; top: number; width: number; height: number };

/** Attribute cards set so the lightbox can find the thumbnail it opened from. */
export const ORIGIN_ATTR = "data-lightbox-origin";

export function toRect(r: DOMRect): Rect {
  return { left: r.left, top: r.top, width: r.width, height: r.height };
}

/** Rect an `object-contain` image of `ratio` (w/h) occupies inside `stage`. */
export function containRect(stage: Rect, ratio: number): Rect {
  let width = stage.width;
  let height = width / ratio;
  if (height > stage.height) {
    height = stage.height;
    width = height * ratio;
  }
  return {
    left: stage.left + (stage.width - width) / 2,
    top: stage.top + (stage.height - height) / 2,
    width,
    height,
  };
}

/** Applies the lightbox's zoom (about the stage center) and pan to a rect. */
export function zoomRect(rect: Rect, zoom: number, pan: { x: number; y: number }): Rect {
  const width = rect.width * zoom;
  const height = rect.height * zoom;
  const cx = rect.left + rect.width / 2 + pan.x;
  const cy = rect.top + rect.height / 2 + pan.y;
  return { left: cx - width / 2, top: cy - height / 2, width, height };
}

/** True when at least part of the rect is on screen (and it has a size). */
export function isOnScreen(r: Rect): boolean {
  return (
    r.width > 0 &&
    r.height > 0 &&
    r.top + r.height > 0 &&
    r.top < window.innerHeight &&
    r.left + r.width > 0 &&
    r.left < window.innerWidth
  );
}

/** The card element for a photo, if it is rendered and on screen. */
export function findOrigin(key: string): HTMLElement | null {
  const matches = document.querySelectorAll<HTMLElement>(
    `[${ORIGIN_ATTR}="${CSS.escape(key)}"]`
  );
  for (const el of matches) {
    if (isOnScreen(toRect(el.getBoundingClientRect()))) return el;
  }
  return null;
}
