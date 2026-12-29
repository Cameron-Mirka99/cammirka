import { describe, expect, it } from "vitest";
import { scrollEdges } from "./useScrollEdges";

describe("scrollEdges", () => {
  it("only moves forward from the start", () => {
    expect(scrollEdges({ scrollLeft: 0, clientWidth: 400, scrollWidth: 1200 })).toEqual({
      canScrollBack: false,
      canScrollForward: true,
    });
  });

  it("moves both ways from the middle", () => {
    expect(scrollEdges({ scrollLeft: 300, clientWidth: 400, scrollWidth: 1200 })).toEqual({
      canScrollBack: true,
      canScrollForward: true,
    });
  });

  it("treats a fraction of a pixel short of the end as the end", () => {
    expect(scrollEdges({ scrollLeft: 799.5, clientWidth: 400, scrollWidth: 1200 })).toEqual({
      canScrollBack: true,
      canScrollForward: false,
    });
  });

  it("stays put when everything fits", () => {
    expect(scrollEdges({ scrollLeft: 0, clientWidth: 400, scrollWidth: 400 })).toEqual({
      canScrollBack: false,
      canScrollForward: false,
    });
  });
});
