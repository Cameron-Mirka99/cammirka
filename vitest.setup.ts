import "@testing-library/jest-dom/vitest";

// jsdom has no IntersectionObserver; framer-motion's whileInView needs one.
// This stub never reports intersections, so in-view animations just stay in
// their initial state, which is fine for tests that only check DOM structure.
class IntersectionObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return [];
  }
}
globalThis.IntersectionObserver ??=
  IntersectionObserverStub as unknown as typeof IntersectionObserver;
