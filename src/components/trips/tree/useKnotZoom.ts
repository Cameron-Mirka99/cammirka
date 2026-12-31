/** Opens a knot into its trip's hero image on the way to the trip page. */

"use client";

import { startTransition, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useRouter } from "next/navigation";
import { useQueryClient, type QueryClient } from "@tanstack/react-query";
import type { Trip } from "@/lib/api/types";
import { prefersReducedMotion } from "@/lib/hooks/useReducedMotion";
import { tripPhotosQuery } from "@/lib/query/useTrips";
import { heroStyle } from "../heroFocus";
import { pickHero } from "../pickHero";

/** Longer than this and a plain page change is better than waiting. */
const HERO_WAIT_MS = 1500;

/** Where the zoom starts, and the picture that grows from there. */
export type Ghost = {
  slug: string;
  src: string;
  style: React.CSSProperties;
  left: number;
  top: number;
  size: number;
};

/** A plain click in a browser that can animate between pages. */
function canZoom(event: React.MouseEvent) {
  const modified = event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
  return !modified && "startViewTransition" in document && !prefersReducedMotion();
}

/** The knot's place on screen, squared off so it can be drawn as a circle. */
function knotCircle(knot: Element) {
  const box = knot.getBoundingClientRect();
  const size = Math.max(box.width, box.height);
  return { left: box.left + (box.width - size) / 2, top: box.top + (box.height - size) / 2, size };
}

/** The hero, once it is downloaded and ready to draw. */
async function loadHero(client: QueryClient, trip: Trip) {
  const hero = pickHero(trip, await client.fetchQuery(tripPhotosQuery(trip.tag)));
  if (!hero) return null;
  const image = new Image();
  image.src = hero.url;
  await image.decode();
  return { src: hero.url, style: heroStyle(trip, hero) };
}

/** `loadHero`, giving up (null) if it is slow or fails. */
function heroInTime(client: QueryClient, trip: Trip) {
  const tooSlow = new Promise<null>((resolve) => setTimeout(resolve, HERO_WAIT_MS, null));
  const loaded = loadHero(client, trip).catch((error) => {
    console.warn("Could not load the hero image to zoom into", error);
    return null;
  });
  return Promise.race([loaded, tooSlow]);
}

export function useKnotZoom() {
  const router = useRouter();
  const client = useQueryClient();
  const [ghost, setGhost] = useState<Ghost | null>(null);
  const busy = useRef(false);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => void (mounted.current = false);
  }, []);

  const open = async (event: React.MouseEvent, trip: Trip) => {
    if (!canZoom(event)) return; // the link works as usual
    event.preventDefault();
    if (busy.current) return;
    busy.current = true;
    const circle = knotCircle(event.currentTarget);
    const hero = await heroInTime(client, trip);
    // The visitor may have gone elsewhere while the image loaded.
    if (!mounted.current) return;
    // The ghost has to be on screen before the page changes, to animate from.
    if (hero) flushSync(() => setGhost({ slug: trip.slug, ...hero, ...circle }));
    startTransition(() => router.push(`/trips/${trip.slug}`));
  };

  return { ghost, open };
}
