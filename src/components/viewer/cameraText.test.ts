import { describe, it, expect } from "vitest";
import { cameraSections, formatCaptureDate } from "./cameraText";

describe("camera text", () => {
  it("groups the known settings into labelled rows", () => {
    expect(
      cameraSections({ camera: "Canon EOS R5m2", focalLength: 500, aperture: 7.1, exposureTime: 0.0005, iso: 800 })
    ).toEqual([
      { title: "Equipment", rows: [{ label: "Camera", value: "Canon EOS R5m2" }] },
      {
        title: "Exposure",
        rows: [
          { label: "Focal length", value: "500mm" },
          { label: "Aperture", value: "f/7.1" },
          { label: "Shutter", value: "1/2000s" },
          { label: "ISO", value: "800" },
        ],
      },
    ]);
  });

  it("formats the date as written, and handles missing data", () => {
    expect(formatCaptureDate("2026-06-08")).toBe("June 8, 2026");
    expect(formatCaptureDate(undefined)).toBeNull();
    expect(cameraSections({})).toEqual([]);
  });
});
