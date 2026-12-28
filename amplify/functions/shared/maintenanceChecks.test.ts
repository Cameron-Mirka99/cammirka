import { describe, expect, it, vi } from "vitest";
import { selectMissingMappings } from "./folderMappings.js";
import { countDriftedTags } from "./tagCounts.js";

vi.mock("@aws-sdk/client-cognito-identity-provider", () => ({ CognitoIdentityProviderClient: class {} }));
vi.mock("./scanAll.js", () => ({ scanAll: vi.fn() }));

describe("selectMissingMappings", () => {
  it("skips existing rows, banned users and deleted folders", () => {
    const wanted = [
      { folderId: "a", username: "new" },
      { folderId: "a", username: "member" },
      { folderId: "a", username: "removed" },
      { folderId: "gone", username: "orphan" },
    ];
    const missing = selectMissingMappings(
      wanted,
      [{ folderId: "a", username: "member" }],
      [{ folderId: "a", username: "removed" }],
      [{ folderId: "a" }],
    );
    expect(missing).toEqual([{ folderId: "a", username: "new" }]);
  });
});

describe("countDriftedTags", () => {
  it("counts only tags whose stored count is wrong", () => {
    const tags = [
      { tagKey: "right", count: 2 },
      { tagKey: "wrong", count: 5 },
      { tagKey: "unused", count: 0 },
    ];
    expect(countDriftedTags(tags, new Map([["right", 2], ["wrong", 1]]))).toBe(1);
  });
});
