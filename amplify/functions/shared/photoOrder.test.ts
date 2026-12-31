import { describe, expect, it } from "vitest";
import { sortByCapture } from "./photoOrder.js";

const photo = (canonicalKey: string, uploaded = "2030-01-01") => ({ canonicalKey, lastModified: new Date(uploaded) });

describe("sortByCapture", () => {
  it("puts photos in the order they were taken, not uploaded", () => {
    const meta = new Map([
      ["late", { takenAt: Date.parse("2029-07-05T10:00:00Z") }],
      ["early", { camera: { capturedOn: "2029-07-03" } }],
    ]);
    const sorted = sortByCapture([photo("late"), photo("unknown"), photo("early")], meta);
    expect(sorted.map((p) => p.canonicalKey)).toEqual(["early", "late", "unknown"]);
  });

  it("falls back to the file number when the dates match", () => {
    const sorted = sortByCapture([photo("IMG_10"), photo("IMG_9")], new Map());
    expect(sorted.map((p) => p.canonicalKey)).toEqual(["IMG_9", "IMG_10"]);
  });
});
