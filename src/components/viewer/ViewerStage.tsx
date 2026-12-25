"use client";

import { useRef, useState, type PointerEvent, type RefObject } from "react";
import type { Photo } from "@/lib/api/types";
import { getPhotoTitle } from "@/lib/photoTitle";
import { Loupe, type LoupePoint } from "./Loupe";

type ViewerStageProps = {
  photo: Photo;
  loupe: boolean;
  onToggleLoupe: () => void;
  onStep: (delta: number) => void;
  stageRef: (el: HTMLDivElement | null) => void;
  imgRef: RefObject<HTMLImageElement | null>;
  /** Keep the photo out of sight while the opening animation stands in for it. */
  concealed: boolean;
};

const SWIPE_PX = 48;

/** Cursor tracking for the loupe plus horizontal swipe to change photo. */
function useStagePointer(loupe: boolean, onStep: (delta: number) => void) {
  const [point, setPoint] = useState<(LoupePoint & { width: number; height: number }) | null>(null);
  const start = useRef<LoupePoint | null>(null);

  const track = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setPoint({ x: e.clientX - r.left, y: e.clientY - r.top, width: r.width, height: r.height });
  };

  const handlers = {
    onPointerDown: (e: PointerEvent<HTMLDivElement>) => {
      start.current = { x: e.clientX, y: e.clientY };
      track(e);
    },
    onPointerMove: track,
    onPointerLeave: () => setPoint(null),
    onPointerUp: (e: PointerEvent<HTMLDivElement>) => {
      const from = start.current;
      start.current = null;
      if (!from || loupe) return;
      const dx = e.clientX - from.x;
      if (Math.abs(dx) > SWIPE_PX && Math.abs(dx) > Math.abs(e.clientY - from.y)) {
        onStep(dx < 0 ? 1 : -1);
      }
    },
  };
  return { point, handlers };
}

/** The large image area: photo, click-to-loupe, swipe. */
export function ViewerStage(props: ViewerStageProps) {
  const { photo, loupe, onToggleLoupe, onStep, stageRef, imgRef, concealed } = props;
  const { point, handlers } = useStagePointer(loupe, onStep);
  const [natural, setNatural] = useState({ key: "", width: 0, height: 0 });
  const loaded = natural.key === photo.key;

  return (
    <div
      ref={stageRef}
      {...handlers}
      // Phones: fixed share of the screen, and vertical drags scroll to the
      // panel unless the loupe is following the finger.
      className={`relative h-[62dvh] shrink-0 select-none overflow-hidden md:h-auto md:min-w-0 md:flex-1 ${
        loupe ? "touch-none cursor-none" : "touch-pan-y cursor-zoom-in"
      } ${concealed ? "invisible" : ""}`}
    >
      {/* Thumbnail stays underneath, even after load: removing it as the full
          image starts fading in from transparent would flash the background. */}
      {photo.thumbnailUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={photo.thumbnailUrl} alt="" className="absolute inset-0 h-full w-full object-contain" />
      )}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        key={photo.key}
        ref={imgRef}
        src={photo.url}
        alt={getPhotoTitle(photo)}
        draggable={false}
        onClick={onToggleLoupe}
        onContextMenu={(e) => e.preventDefault()}
        onLoad={(e) =>
          setNatural({
            key: photo.key,
            width: e.currentTarget.naturalWidth,
            height: e.currentTarget.naturalHeight,
          })
        }
        className={`absolute inset-0 h-full w-full object-contain transition-opacity duration-300 ${
          loaded ? "opacity-100" : "opacity-0"
        }`}
      />
      {loupe && loaded && point && (
        <Loupe src={photo.url} point={point} stage={point} natural={natural} />
      )}
    </div>
  );
}
