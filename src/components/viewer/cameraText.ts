import type { CameraInfo } from "@/lib/api/types";

/** "June 8, 2026" from "2026-06-08", without shifting across time zones. */
export function formatCaptureDate(capturedOn?: string): string | null {
  if (!capturedOn) return null;
  const date = new Date(`${capturedOn}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString("en-US", { dateStyle: "long", timeZone: "UTC" });
}

function shutter(seconds: number) {
  return seconds < 1 ? `1/${Math.round(1 / seconds)}s` : `${seconds}s`;
}

/** One line of whatever is known, or null when there is nothing to show. */
export function formatSettings(info?: CameraInfo): string | null {
  if (!info) return null;
  const parts = [
    info.camera,
    info.lens,
    info.focalLength && `${Math.round(info.focalLength)}mm`,
    info.aperture && `f/${info.aperture}`,
    info.exposureTime && shutter(info.exposureTime),
    info.iso && `ISO ${info.iso}`,
  ].filter(Boolean);
  return parts.length ? parts.join(" · ") : null;
}
