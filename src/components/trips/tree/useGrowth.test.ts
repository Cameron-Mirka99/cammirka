import { beforeEach, describe, expect, it } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { GROWN_KEY, useGrowth } from "./useGrowth";

describe("useGrowth", () => {
  beforeEach(() => window.sessionStorage.clear());

  it("grows from the center on the first visit and remembers it", async () => {
    const { result } = renderHook(() => useGrowth(5, 100));
    expect(result.current).toBeLessThan(100);

    await waitFor(() => expect(window.sessionStorage.getItem(GROWN_KEY)).toBe("yes"), { timeout: 5000 });
    expect(result.current).toBe(100);
  });

  it("starts full grown after that", () => {
    window.sessionStorage.setItem(GROWN_KEY, "yes");
    expect(renderHook(() => useGrowth(5, 100)).result.current).toBe(100);
  });
});
