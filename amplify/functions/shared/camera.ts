import exifr from "exifr";

/**
 * The camera details we choose to store and show. Deliberately a short allow
 * list: GPS, serial numbers and owner names are never read.
 */
export type CameraInfo = {
  camera?: string;
  lens?: string;
  focalLength?: number;
  aperture?: number;
  /** Seconds, e.g. 0.0005 for 1/2000. */
  exposureTime?: number;
  iso?: number;
  /** "YYYY-MM-DD" as the camera wrote it (EXIF has no time zone). */
  capturedOn?: string;
};

const TAGS = ["Make", "Model", "LensModel", "FocalLength", "FNumber", "ExposureTime", "ISO", "DateTimeOriginal"];

const text = (value: unknown) =>
  typeof value === "string" && value.trim() ? value.trim() : undefined;

const positive = (value: unknown) =>
  typeof value === "number" && Number.isFinite(value) && value > 0 ? value : undefined;

/** "Canon" + "Canon EOS R5m2" stays as the model; otherwise make + model. */
function cameraName(make?: string, model?: string) {
  if (!model) return make;
  const brand = make?.split(" ")[0];
  if (!brand || model.toLowerCase().startsWith(brand.toLowerCase())) return model;
  return `${brand} ${model}`;
}

/** EXIF dates look like "2026:06:08 08:00:00". */
function captureDate(value: unknown) {
  const match = /^((?:19|20)\d{2}):(\d{2}):(\d{2})/.exec(text(value) ?? "");
  return match ? `${match[1]}-${match[2]}-${match[3]}` : undefined;
}

/** Best effort: returns undefined rather than ever failing an upload. */
export async function readCameraInfo(image: Buffer): Promise<CameraInfo | undefined> {
  try {
    const raw = await exifr.parse(image, { pick: TAGS, reviveValues: false });
    if (!raw) return undefined;
    const info: CameraInfo = {
      camera: cameraName(text(raw.Make), text(raw.Model)),
      lens: text(raw.LensModel),
      focalLength: positive(raw.FocalLength),
      aperture: positive(raw.FNumber),
      exposureTime: positive(raw.ExposureTime),
      iso: positive(raw.ISO),
      capturedOn: captureDate(raw.DateTimeOriginal),
    };
    // Drop empty fields: DynamoDB rejects undefined values.
    const entries = Object.entries(info).filter(([, value]) => value !== undefined);
    return entries.length ? (Object.fromEntries(entries) as CameraInfo) : undefined;
  } catch (error) {
    console.error("Could not read camera details", error);
    return undefined;
  }
}
