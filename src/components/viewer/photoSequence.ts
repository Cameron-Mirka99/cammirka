import type { Photo } from "@/lib/api/types";

/**
 * In-memory hand-off from a gallery to the routed viewer: which photos the
 * visitor was looking at, so the filmstrip and arrows follow the same order.
 * Lost on reload by design; the viewer then loads what it needs itself.
 */
let sequence: Photo[] = [];

export function setPhotoSequence(photos: Photo[]) {
  sequence = photos;
}

/** The remembered sequence, only if it actually contains `key`. */
export function getPhotoSequence(key: string): Photo[] | null {
  return sequence.some((p) => p.key === key) ? sequence : null;
}

/** URL for a photo's page. Keys may contain "/", hence per-segment encoding. */
export function photoHref(key: string, search = ""): string {
  const path = key.split("/").map(encodeURIComponent).join("/");
  return `/archive/photo/${path}${search}`;
}

/** Inverse of photoHref for the `[...key]` route param. */
export function keyFromSegments(segments: string[]): string {
  return segments
    .map((s) => {
      try {
        return decodeURIComponent(s);
      } catch {
        return s;
      }
    })
    .join("/");
}
