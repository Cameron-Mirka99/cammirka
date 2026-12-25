// @vitest-environment node
import { describe, it, expect } from "vitest";
import { readCameraInfo } from "./camera.js";

// 8x8 JPEG carrying EXIF camera settings, a capture date and a GPS position.
const WITH_EXIF =
  "/9j/4AAQSkZJRgABAQAAAQABAAD/4QEqRXhpZgAATU0AKgAAAAgABAEPAAIAAAAGAAAAPgEQAAIAAAAPAAAARIdpAAQAAAABAAAAVIglAAQAAAABAAAA7AAAAABDYW5vbgBDYW5vbiBFT1MgUjVtMgAAAAaCmgAFAAAAAQAAAKKCnQAFAAAAAQAAAKqIJwADAAAAAQMgAACQAwACAAAAFAAAALKSCgAFAAAAAQAAAMakNAACAAAAHgAAAM4AAAAAAAAAAQAAB9AAAABHAAAACjIwMjY6MDY6MDggMDg6MDA6MDAAAAAB9AAAAAFSRjEwMC01MDBtbSBGNC41LTcuMSBMIElTIFVTTQAAAgABAAIAAAACTgAAAAACAAUAAAADAAABCgAAAAAAAAAoAAAAAQAAAAAAAAABAAAAAAAAAAH/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCAAIAAgDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD5/ooooA//2Q==";

describe("readCameraInfo", () => {
  it("returns only the allowed camera fields, never GPS", async () => {
    expect(await readCameraInfo(Buffer.from(WITH_EXIF, "base64"))).toEqual({
      camera: "Canon EOS R5m2",
      lens: "RF100-500mm F4.5-7.1 L IS USM",
      focalLength: 500,
      aperture: 7.1,
      exposureTime: 0.0005,
      iso: 800,
      capturedOn: "2026-06-08",
    });
  });

  it("returns undefined for data without camera details", async () => {
    expect(await readCameraInfo(Buffer.from("not an image"))).toBeUndefined();
  });
});
