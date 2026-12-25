"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { createPortal } from "react-dom";
import { motion, useReducedMotion } from "framer-motion";
import type { Photo } from "@/lib/api/types";
import {
  containRect,
  findOrigin,
  toRect,
  zoomRect,
  type Rect,
} from "./lightboxMorphGeometry";

/**
 * Thumbnail <-> lightbox morph (FLIP-style), layered on top of the existing
 * Radix dialog without touching its zoom/pan/navigation logic.
 *
 * A "ghost" <img> is drawn in a body portal above the dialog and animated
 * between the thumbnail's on-screen rect and the rect the full image
 * occupies in the lightbox stage. While it flies, the real thumbnail is
 * hidden so it looks lifted out of the grid. If the origin card is not on
 * screen (scrolled away, different page of results, reduced motion), no
 * ghost is created and the lightbox opens/closes exactly as before.
 *
 * Opening: ghost starts at the thumbnail rect. The caller keeps the real
 * image hidden while `opening` is true (otherwise it shows full size behind
 * the growing ghost), and the ghost is removed once it has landed AND the
 * full image has loaded (so there is never a blank frame in between).
 * Closing: the dialog unmounts immediately; the ghost (plus a fading
 * backdrop that stands in for the dialog overlay) flies back to the card.
 */

type Flight = {
  kind: "open" | "close";
  key: string;
  src: string;
  ratio: number;
  from: Rect;
  to: Rect | null;
  origin: HTMLElement;
  landed: boolean;
};

type Options = {
  open: boolean;
  photo: Photo | null;
  stageEl: HTMLElement | null;
  imgRef: RefObject<HTMLImageElement | null>;
  src: string | null;
  zoom: number;
  pan: { x: number; y: number };
  imgLoaded: boolean;
};

/** Hides/restores a card without unmounting it (keeps its layout slot). */
function hideOrigin(el: HTMLElement) {
  el.style.visibility = "hidden";
}
function showOrigin(el: HTMLElement) {
  el.style.visibility = "";
}

const EASE = [0.22, 1, 0.36, 1] as const;
const DURATION = 0.5;

function ratioOf(photo: Photo | null, img: HTMLImageElement | null | undefined) {
  if (photo?.width && photo.height) return photo.width / photo.height;
  if (img?.naturalWidth && img.naturalHeight) return img.naturalWidth / img.naturalHeight;
  return 4 / 5;
}

export function useLightboxMorph(opts: Options) {
  const { open, photo, stageEl, imgRef, src, zoom, pan, imgLoaded } = opts;
  const reduced = useReducedMotion();
  const [flight, setFlight] = useState<Flight | null>(null);
  const wasOpen = useRef(false);

  const end = useCallback((f: Flight | null) => {
    if (f) showOrigin(f.origin);
    setFlight(null);
  }, []);

  // Open: build a flight from the clicked card's rect. Runs before paint.
  useLayoutEffect(() => {
    const justOpened = open && !wasOpen.current;
    wasOpen.current = open;
    if (!justOpened || reduced || !photo) return;
    const origin = findOrigin(photo.key);
    const thumb = origin?.querySelector("img");
    if (!origin || !thumb) return;
    // Origin is hidden once the flight has a destination (next effect), so
    // there is no frame where it disappears with nothing drawn in its place.
    setFlight({
      kind: "open",
      key: photo.key,
      src: thumb.currentSrc || thumb.src,
      ratio: ratioOf(photo, thumb),
      from: toRect(origin.getBoundingClientRect()),
      to: null,
      origin,
      landed: false,
    });
  }, [open, photo, reduced]);

  // Destination = where the full image sits in the stage once it mounts.
  useLayoutEffect(() => {
    if (!flight || flight.kind !== "open" || flight.to || !stageEl) return;
    hideOrigin(flight.origin);
    setFlight({ ...flight, to: containRect(toRect(stageEl.getBoundingClientRect()), flight.ratio) });
  }, [flight, stageEl]);

  // Cancel an opening flight if the user navigates away mid-flight.
  useEffect(() => {
    if (flight?.kind === "open" && photo && photo.key !== flight.key) end(flight);
  }, [photo, flight, end]);

  // Remove the opening ghost once it landed and the real image is ready.
  useEffect(() => {
    if (flight?.kind === "open" && flight.landed && imgLoaded) end(flight);
  }, [flight, imgLoaded, end]);

  // Never leave a thumbnail hidden if the component unmounts mid-flight.
  const latest = useRef<Flight | null>(null);
  useEffect(() => {
    latest.current = flight;
  }, [flight]);
  useEffect(
    () => () => {
      if (latest.current) showOrigin(latest.current.origin);
    },
    []
  );

  /** Call right before closing the dialog; starts the return flight. */
  const beginClose = useCallback(() => {
    if (reduced || !photo || !stageEl) return;
    const origin = findOrigin(photo.key);
    const fullSrc = src ?? origin?.querySelector("img")?.currentSrc;
    if (!origin || !fullSrc) return;
    const ratio = ratioOf(photo, imgRef.current);
    const shown = zoomRect(containRect(toRect(stageEl.getBoundingClientRect()), ratio), zoom, pan);
    hideOrigin(origin);
    setFlight({
      kind: "close",
      key: photo.key,
      src: fullSrc,
      ratio,
      from: shown,
      to: toRect(origin.getBoundingClientRect()),
      origin,
      landed: false,
    });
  }, [reduced, photo, stageEl, src, imgRef, zoom, pan]);

  const layer =
    flight?.to && typeof document !== "undefined"
      ? createPortal(
          <>
            {flight.kind === "close" && (
              <motion.div
                aria-hidden
                className="pointer-events-none fixed inset-0 z-[109] bg-black/95"
                initial={{ opacity: 1 }}
                animate={{ opacity: 0 }}
                transition={{ duration: DURATION, ease: EASE }}
              />
            )}
            <motion.img
              key={`${flight.kind}-${flight.key}`}
              aria-hidden
              alt=""
              src={flight.src}
              className="pointer-events-none fixed z-[110] object-cover"
              initial={flight.from}
              animate={flight.to}
              transition={{ duration: DURATION, ease: EASE }}
              onAnimationComplete={() => {
                if (flight.kind === "close") end(flight);
                else setFlight((f) => (f ? { ...f, landed: true } : f));
              }}
            />
          </>,
          document.body
        )
      : null;

  return { beginClose, layer, opening: flight?.kind === "open" };
}
