import { describe, it, expect } from "vitest";
import { selectWithRange, tagCoverage, toggleTag } from "./tagSelection";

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

describe("tagCoverage", () => {
  it("reports whether all, some or none of the selection has the tag", () => {
    expect(tagCoverage(items, new Set(["a"]), "Eagle")).toBe("all");
    expect(tagCoverage(items, new Set(["a", "b"]), "Eagle")).toBe("some");
    expect(tagCoverage(items, new Set(), "Eagle")).toBe("none");
  });
});

describe("selectWithRange", () => {
  const ids = ["a", "b", "c", "d"];

  it("toggles one item without an anchor", () => {
    expect([...selectWithRange(ids, new Set(["a"]), "a", null)]).toEqual([]);
  });

  it("selects the range from a selected anchor, in either direction", () => {
    expect([...selectWithRange(ids, new Set(["c"]), "a", "c")].sort()).toEqual(["a", "b", "c"]);
  });

  it("clears the range from an unselected anchor", () => {
    expect([...selectWithRange(ids, new Set(["c", "d"]), "c", "a")]).toEqual(["d"]);
  });
});
