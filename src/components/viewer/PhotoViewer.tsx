"use client";

import { useEffect, useRef, useState } from "react";
import type { Photo } from "@/lib/api/types";
import { useLightboxMorph } from "@/components/gallery/useLightboxMorph";
import { AmbientBackdrop } from "./AmbientBackdrop";
import { Filmstrip } from "./Filmstrip";
import { ViewerInfo } from "./ViewerInfo";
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
};

const MORPH_MS = 500;

/** Arrow keys step, L toggles the loupe. */
function useViewerKeys(onStep: (delta: number) => void, onLoupe: () => void) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "ArrowRight") onStep(1);
      else if (e.key === "ArrowLeft") onStep(-1);
      else if (e.key.toLowerCase() === "l") onLoupe();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onStep, onLoupe]);
}

/**
 * Full-bleed photo view shared by the modal (over the archive) and the
 * standalone photo page. Stepping swaps only the photo (see useCurrentPhoto),
 * so the loupe stays on and the opening morph does not replay.
 */
export function PhotoViewer({ photos, index, onSelect, onClose, morph = false }: PhotoViewerProps) {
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
  useViewerKeys(step, toggleLoupe);

  const close = () => {
    if (!morph) return onClose();
    // Let the return flight play over the grid before the route changes.
    flight.beginClose();
    setClosing(true);
    window.setTimeout(onClose, MORPH_MS);
  };

  return (
    <div className={`relative flex h-full w-full flex-col bg-[#0b0c08] ${closing ? "invisible" : ""}`}>
      <AmbientBackdrop src={photo.thumbnailUrl ?? photo.url} />
      <div className="relative flex min-h-0 flex-1 flex-col">
        <div className="flex justify-end px-4 pt-3">
          <button onClick={close} aria-label="Close" className="text-2xl text-white/70 hover:text-white">
            ×
          </button>
        </div>
        <ViewerStage
          photo={photo}
          loupe={loupe}
          onToggleLoupe={toggleLoupe}
          onStep={step}
          stageRef={setStageEl}
          imgRef={imgRef}
          concealed={flight.opening}
        />
        <ViewerInfo photo={photo} index={index} count={photos.length} loupe={loupe} onToggleLoupe={toggleLoupe} />
        <Filmstrip photos={photos} index={index} onSelect={goTo} />
      </div>
      {flight.layer}
    </div>
  );
}
