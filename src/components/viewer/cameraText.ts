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

export type CameraSection = {
  title: string;
  rows: { label: string; value: string }[];
};

/** Grouped, labelled rows. Unknown fields and empty groups are left out. */
export function cameraSections(info?: CameraInfo): CameraSection[] {
  if (!info) return [];
  const groups: [string, [string, string | undefined][]][] = [
    [
      "Equipment",
      [
        ["Camera", info.camera],
        ["Lens", info.lens],
      ],
    ],
    [
      "Exposure",
      [
        ["Focal length", info.focalLength ? `${Math.round(info.focalLength)}mm` : undefined],
        ["Aperture", info.aperture ? `f/${info.aperture}` : undefined],
        ["Shutter", info.exposureTime ? shutter(info.exposureTime) : undefined],
        ["ISO", info.iso ? String(info.iso) : undefined],
      ],
    ],
  ];
  return groups
    .map(([title, rows]) => ({
      title,
      rows: rows.flatMap(([label, value]) => (value ? [{ label, value }] : [])),
    }))
    .filter((section) => section.rows.length > 0);
}
