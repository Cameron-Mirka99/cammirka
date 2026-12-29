"use client";

import { useState } from "react";
import type { Photo } from "@/lib/api/types";
import { getPhotoTitle } from "@/lib/photoTitle";
import { Skeleton } from "@/components/ui/Skeleton";

/** Shape assumed for older photos that have no stored dimensions. */
const FALLBACK_RATIO = 4 / 5;

/** One fixed-height photo in the Newest strip. */
export function NewestCard({ photo, onOpen }: { photo: Photo; onOpen: () => void }) {
  const [loaded, setLoaded] = useState(false);
  const ratio = photo.width && photo.height ? photo.width / photo.height : FALLBACK_RATIO;

  return (
    <button
      onClick={onOpen}
      data-lightbox-origin={photo.key}
      // The width cap leaves the next photo peeking in on narrow phones, which
      // is the swipe cue now that there is no scrollbar.
      className="group relative h-56 max-w-[85%] shrink-0 overflow-hidden rounded-sm bg-surface xl:h-64 2xl:h-72"
      style={{ aspectRatio: ratio }}
    >
      {!loaded && <Skeleton className="absolute inset-0" />}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={photo.thumbnailUrl ?? photo.url}
        alt={getPhotoTitle(photo)}
        loading="lazy"
        decoding="async"
        onLoad={() => setLoaded(true)}
        className={`h-full w-full object-cover transition-opacity duration-500 ease-out group-hover:scale-[1.02] ${
          loaded ? "opacity-100" : "opacity-0"
        }`}
      />
    </button>
  );
}
