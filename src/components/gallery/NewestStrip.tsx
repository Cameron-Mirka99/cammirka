"use client";

import { useRef } from "react";
import clsx from "clsx";
import type { Photo } from "@/lib/api/types";
import { useReducedMotion } from "@/lib/hooks/useReducedMotion";
import { NewestCard } from "./NewestCard";
import { useScrollEdges, type ScrollEdges } from "./useScrollEdges";

/** Share of the visible width one arrow press moves, so one photo carries over. */
const PAGE_SHARE = 0.8;
const FADE = "4rem";

/** Fades whichever side still has photos beyond it. */
function edgeMask({ canScrollBack, canScrollForward }: ScrollEdges): string {
  const start = canScrollBack ? `transparent, black ${FADE}` : "black";
  const end = canScrollForward ? `black calc(100% - ${FADE}), transparent` : "black";
  return `linear-gradient(to right, ${start}, ${end})`;
}

type ArrowProps = { direction: -1 | 1; visible: boolean; onClick: () => void };

function Arrow({ direction, visible, onClick }: ArrowProps) {
  return (
    <button
      onClick={onClick}
      disabled={!visible}
      aria-label={direction < 0 ? "Previous photos" : "More photos"}
      className={clsx(
        "absolute top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-xl text-white backdrop-blur transition-opacity hover:bg-black/70 sm:flex",
        direction < 0 ? "left-2" : "right-2",
        !visible && "pointer-events-none opacity-0"
      )}
    >
      {direction < 0 ? "‹" : "›"}
    </button>
  );
}

type NewestStripProps = { photos: Photo[]; onOpen: (index: number) => void };

/** Sideways row of the latest photos, with arrows and faded edges. */
export function NewestStrip({ photos, onOpen }: NewestStripProps) {
  const scroller = useRef<HTMLDivElement>(null);
  const still = useReducedMotion();
  const { onScroll, ...edges } = useScrollEdges(scroller, photos);
  const page = (direction: -1 | 1) => {
    const element = scroller.current;
    if (!element) return;
    element.scrollBy({
      left: direction * element.clientWidth * PAGE_SHARE,
      behavior: still ? "auto" : "smooth",
    });
  };

  return (
    <div className="relative">
      <div
        ref={scroller}
        onScroll={onScroll}
        className="flex gap-4 overflow-x-auto [scrollbar-width:none]"
        style={{ maskImage: edgeMask(edges) }}
      >
        {photos.map((photo, index) => (
          <NewestCard key={photo.key} photo={photo} onOpen={() => onOpen(index)} />
        ))}
      </div>
      <Arrow direction={-1} visible={edges.canScrollBack} onClick={() => page(-1)} />
      <Arrow direction={1} visible={edges.canScrollForward} onClick={() => page(1)} />
    </div>
  );
}
