import { describe, expect, it } from "vitest";
import { getManagedPhotoKeysFromStorageKey } from "../../../amplify/functions/shared/photoPaths";
import { storageKeyOf } from "./useAdminFolderPhotos";

const base = { key: "public/Game June 20, 2026.jpg", url: "" };

describe("storageKeyOf", () => {
  it("makes the backend target the full/ object, not a legacy one", () => {
    const sent = storageKeyOf({ ...base, storageKey: "public/full/Game June 20, 2026.jpg" });
    const photo = getManagedPhotoKeysFromStorageKey(sent);
    expect(photo?.isLegacy).toBe(false);
    expect(photo?.fullKey).toBe(sent);
    expect(photo?.canonicalKey).toBe(base.key);
  });

  it("falls back to key when there is no storageKey", () => {
    expect(storageKeyOf(base)).toBe(base.key);
  });
});
