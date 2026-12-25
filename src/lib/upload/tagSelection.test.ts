import { describe, it, expect } from "vitest";
import { toggleTag } from "./tagSelection";

const items = [
  { id: "a", tags: ["Eagle"] },
  { id: "b", tags: [] as string[] },
  { id: "c", tags: [] as string[] },
];
const tagsOf = (result: typeof items) => result.map((item) => item.tags);

describe("toggleTag", () => {
  it("adds to the whole selection when only some of it has the tag", () => {
    expect(tagsOf(toggleTag(items, new Set(["a", "b"]), "Eagle"))).toEqual([["Eagle"], ["Eagle"], []]);
  });

  it("removes when all of the selection has the tag", () => {
    expect(tagsOf(toggleTag(items, new Set(["a"]), "eagle"))).toEqual([[], [], []]);
  });
});
