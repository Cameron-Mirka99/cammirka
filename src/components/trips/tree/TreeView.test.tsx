import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { TreeView } from "./TreeView";
import { GROWN_KEY } from "./useGrowth";

const fetchTrips = vi.hoisted(() => vi.fn());
const fetchPublicPhotos = vi.hoisted(() => vi.fn());
vi.mock("@/lib/api/trips", () => ({ fetchTrips, saveTrip: vi.fn(), deleteTrip: vi.fn() }));
vi.mock("@/lib/api/photos", () => ({ fetchPublicPhotos }));
const push = vi.hoisted(() => vi.fn());
// The same object each render, as the real router is.
const router = vi.hoisted(() => ({ push, prefetch: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => router }));

const trip = {
  slug: "smokies",
  name: "Smokies",
  place: "Tennessee",
  intro: "",
  abroad: false,
  startDate: "2024-06-04",
  endDate: "2024-06-04",
  tag: "Smokies",
  heroKey: "",
  photoCount: 320,
};

const show = () =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <TreeView />
    </QueryClientProvider>
  );

describe("TreeView", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    // Already seen, so the tree is fully grown from the start.
    window.sessionStorage.setItem(GROWN_KEY, "yes");
    Reflect.deleteProperty(document, "startViewTransition");
    fetchTrips.mockResolvedValue({ trips: [trip] });
    fetchPublicPhotos.mockResolvedValue({ photos: [] });
  });

  it("links each knot to its trip and previews it on focus", async () => {
    show();
    const knot = await screen.findByRole("link", { name: "Smokies, June 4, 2024, 320 photos" });
    expect(knot).toHaveAttribute("href", "/trips/smokies");

    fireEvent.focus(knot);
    expect(await screen.findByRole("link", { name: "Open trip" })).toBeInTheDocument();
  });

  describe("opening a knot", () => {
    const knot = () => screen.findByRole("link", { name: /^Smokies,/ });

    beforeEach(() => {
      fetchPublicPhotos.mockResolvedValue({ photos: [{ key: "moose", url: "moose.jpg" }] });
      // jsdom downloads nothing, so report every image as ready.
      HTMLImageElement.prototype.decode = () => Promise.resolve();
    });

    it("grows the hero image out of the knot, then goes to the trip", async () => {
      Object.assign(document, { startViewTransition: vi.fn() });
      show();
      fireEvent.click(await knot());
      await waitFor(() => expect(push).toHaveBeenCalledWith("/trips/smokies"));
      expect(document.querySelector("img[src='moose.jpg'].h-full.w-full")).toBeInTheDocument();
    });

    it("leaves the link alone where pages cannot animate", async () => {
      show();
      // True means nothing called preventDefault.
      expect(fireEvent.click(await knot())).toBe(true);
    });

    it("leaves a new-tab click alone", async () => {
      Object.assign(document, { startViewTransition: vi.fn() });
      show();
      expect(fireEvent.click(await knot(), { ctrlKey: true })).toBe(true);
      expect(fetchPublicPhotos).toHaveBeenCalledTimes(0);
    });
  });

  describe("the side tree", () => {
    const traveller = () => document.querySelector("[data-trunk-traveller]");

    /** Puts a right-hand tree on the page, as wide as the screen would draw it. */
    function standTree(width: number) {
      const art = document.body.appendChild(document.createElement("div"));
      art.innerHTML = '<svg data-side-trunk="right"></svg>';
      art.firstElementChild!.getBoundingClientRect = () => ({ width, right: 1400, top: 0 }) as DOMRect;
      return art;
    }

    beforeEach(() => window.sessionStorage.clear());

    it("comes over on the first visit of a wide screen", async () => {
      const art = standTree(200);
      show();
      await screen.findByRole("group");
      expect(traveller()).toBeInTheDocument();
      await waitFor(() => expect(traveller()).not.toBeInTheDocument(), { timeout: 5000 });
      art.remove();
    });

    it("stays where it is when the screen is too narrow to show it", async () => {
      const art = standTree(0);
      show();
      await screen.findByRole("group");
      expect(traveller()).not.toBeInTheDocument();
      art.remove();
    });

    it("stays where it is after the first visit", async () => {
      window.sessionStorage.setItem(GROWN_KEY, "yes");
      const art = standTree(200);
      show();
      await screen.findByRole("group");
      expect(traveller()).not.toBeInTheDocument();
      art.remove();
    });
  });

  it("still shows the tree before the first trip", async () => {
    fetchTrips.mockResolvedValue({ trips: [] });
    show();
    expect(await screen.findByRole("group", { name: /tree rings/i })).toBeInTheDocument();
    expect(screen.getByText(/no trips yet/i)).toBeInTheDocument();
  });
});
