/** Orders photos the way they were taken, for trip galleries. */

import type { CameraInfo } from "./camera.js";

type Ordered = { canonicalKey: string; lastModified?: Date };
type CaptureMeta = { takenAt?: number; camera?: CameraInfo };

/**
 * Best known capture time: the exact time a bulk upload recorded, else the
 * camera's date, else when the file arrived.
 */
function captureTime(photo: Ordered, meta?: CaptureMeta) {
  if (meta?.takenAt !== undefined) return meta.takenAt;
  const day = Date.parse(meta?.camera?.capturedOn ?? "");
  return Number.isNaN(day) ? photo.lastModified?.getTime() ?? 0 : day;
}

/** Oldest first. Photos from one moment keep their camera file-name order. */
export function sortByCapture<T extends Ordered>(photos: T[], meta: Map<string, CaptureMeta>) {
  return [...photos].sort(
    (a, b) =>
      captureTime(a, meta.get(a.canonicalKey)) - captureTime(b, meta.get(b.canonicalKey)) ||
      a.canonicalKey.localeCompare(b.canonicalKey, undefined, { numeric: true })
  );
}
