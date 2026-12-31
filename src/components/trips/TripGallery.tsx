/**
 * A trip's photos in rows that read left to right, so they stay in the order
 * they were taken. (The Archive's columns read top to bottom.)
 */

"use client";

import { useState } from "react";
import type { Photo } from "@/lib/api/types";
import { PhotoCard } from "@/components/gallery/PhotoCard";
import { PhotoViewerDialog } from "@/components/viewer/PhotoViewerDialog";

/** Height a row aims for before it stretches to fill the width. */
const ROW_HEIGHT_PX = 220;
/** Shape assumed for older photos with no stored size. */
const FALLBACK_RATIO = 4 / 5;
/** Flex only hands out all the spare width when the grow values reach 1. */
const GROW_SCALE = 100;

/** Widths in proportion to shape give every photo in a row the same height. */
function rowStyle({ width, height }: Photo) {
  const ratio = width && height ? width / height : FALLBACK_RATIO;
  return { flexGrow: ratio * GROW_SCALE, flexBasis: ratio * ROW_HEIGHT_PX };
}

export function TripGallery({ photos }: { photos: Photo[] }) {
  const [selected, setSelected] = useState<number | null>(null);

  return (
    <>
      <div className="flex flex-wrap items-start gap-x-4">
        {photos.map((photo, index) => (
          <div key={photo.key} style={rowStyle(photo)} className="min-w-0">
            <PhotoCard photo={photo} revealIndex={index % 3} onOpen={() => setSelected(index)} />
          </div>
        ))}
        {/* Takes up the slack so a short last row is not blown up to full width.
            Not on phones, where each photo should fill the screen. */}
        <div aria-hidden className="hidden grow-[100000] sm:block" />
      </div>
      <PhotoViewerDialog photos={photos} selectedIndex={selected} onSelect={setSelected} />
    </>
  );
}
