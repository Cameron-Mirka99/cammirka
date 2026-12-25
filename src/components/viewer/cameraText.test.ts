import { describe, it, expect } from "vitest";
import { formatCaptureDate, formatSettings } from "./cameraText";

describe("camera text", () => {
  it("formats a full set of settings", () => {
    expect(
      formatSettings({ camera: "Canon EOS R5m2", focalLength: 500, aperture: 7.1, exposureTime: 0.0005, iso: 800 })
    ).toBe("Canon EOS R5m2 · 500mm · f/7.1 · 1/2000s · ISO 800");
  });

  it("formats the date as written, and handles missing data", () => {
    expect(formatCaptureDate("2026-06-08")).toBe("June 8, 2026");
    expect(formatCaptureDate(undefined)).toBeNull();
    expect(formatSettings({})).toBeNull();
  });
});
