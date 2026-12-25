"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Photo } from "@/lib/api/types";
import { useLightboxMorph } from "@/components/gallery/useLightboxMorph";
import { AmbientBackdrop } from "./AmbientBackdrop";
import { Filmstrip } from "./Filmstrip";
import { ViewerPanel } from "./ViewerPanel";
import { ViewerStage } from "./ViewerStage";

type PhotoViewerProps = {
  photos: Photo[];
  index: number;
  /** Show a different photo from `photos`. Must not remount the viewer. */
  onSelect: (index: number) => void;
  /** Called when the visitor asks to leave (close button). */
  onClose: () => void;
  /** Fly the image to/from its grid card (only when a grid is behind us). */
  morph?: boolean;
  /** Private gallery: no share link, and tags don't link to the public archive. */
  isPrivate?: boolean;
  /** Extra caption-bar buttons (like, download). */
  actions?: ReactNode;
};

const MORPH_MS = 500;

/** Fetches the previous and next photos early so stepping feels instant. */
function usePreloadNeighbors(photos: Photo[], index: number) {
  useEffect(() => {
    for (const delta of [-1, 1]) {
      const neighbor = photos[(index + delta + photos.length) % photos.length];
      if (neighbor) new window.Image().src = neighbor.url;
    }
  }, [photos, index]);
}

/** Arrow keys step, L toggles the loupe, Escape closes. */
function useViewerKeys(onStep: (delta: number) => void, onLoupe: () => void, onClose: () => void) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "ArrowRight") onStep(1);
      else if (e.key === "ArrowLeft") onStep(-1);
      else if (e.key.toLowerCase() === "l") onLoupe();
      else if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onStep, onLoupe, onClose]);
}

/**
 * Full-bleed photo view shared by the modal (over the archive) and the
 * standalone photo page. Stepping swaps only the photo (see useCurrentPhoto),
 * so the loupe stays on and the opening morph does not replay.
 */
export function PhotoViewer(props: PhotoViewerProps) {
  const { photos, index, onSelect, onClose, morph = false, isPrivate, actions } = props;
  const photo = photos[index]!;
  const [loupe, setLoupe] = useState(false);
  const [closing, setClosing] = useState(false);
  const [stageEl, setStageEl] = useState<HTMLDivElement | null>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  const flight = useLightboxMorph({
    open: morph,
    photo,
    stageEl,
    imgRef,
    src: photo.url,
    zoom: 1,
    pan: { x: 0, y: 0 },
    imgLoaded: true,
  });

  const goTo = (next: number) => onSelect((next + photos.length) % photos.length);
  const step = (delta: number) => goTo(index + delta);
  const toggleLoupe = () => setLoupe((v) => !v);
  const close = () => {
    if (closing) return; // a second Escape must not navigate back twice
    if (!morph) return onClose();
    // Let the return flight play over the grid before the route changes.
    flight.beginClose();
    setClosing(true);
    window.setTimeout(onClose, MORPH_MS);
  };
  useViewerKeys(step, toggleLoupe, close);
  usePreloadNeighbors(photos, index);

  return (
    <div className={`relative flex h-full w-full flex-col bg-[#0b0c08] ${closing ? "invisible" : ""}`}>
      <AmbientBackdrop src={photo.thumbnailUrl ?? photo.url} />
      <div className="relative flex min-h-0 flex-1 flex-col">
        <button
          onClick={close}
          aria-label="Close"
          className="absolute right-4 top-2 z-30 text-2xl text-white/70 hover:text-white"
        >
          ×
        </button>
        {/* Side by side from md up; on phones the panel sits below and this scrolls. */}
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto md:flex-row md:overflow-hidden">
          <ViewerStage
            photo={photo}
            loupe={loupe}
            onToggleLoupe={toggleLoupe}
            onStep={step}
            stageRef={setStageEl}
            imgRef={imgRef}
            concealed={flight.opening}
          />
          <ViewerPanel
            photo={photo}
            index={index}
            count={photos.length}
            loupe={loupe}
            onToggleLoupe={toggleLoupe}
            isPrivate={isPrivate}
            actions={actions}
          />
        </div>
        <Filmstrip photos={photos} index={index} onSelect={goTo} />
      </div>
      {flight.layer}
    </div>
  );
}
