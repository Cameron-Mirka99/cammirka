"use client";

import { useState } from "react";
import type { Photo } from "@/lib/api/types";
import { PhotoCard } from "./PhotoCard";
import { PhotoViewerDialog } from "@/components/viewer/PhotoViewerDialog";

type PhotoGridProps = {
  photos: Photo[];
  showDownload?: boolean;
  emptyMessage?: string;
  onToggleLike?: (photo: Photo) => void;
  /** When given, the caller shows the photo itself and no viewer is rendered. */
  onOpenPhoto?: (index: number) => void;
};

export function PhotoGrid({
  photos,
  showDownload = false,
  emptyMessage = "No photos found.",
  onToggleLike,
  onOpenPhoto,
}: PhotoGridProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  if (photos.length === 0) {
    return (
      <p className="py-24 text-center text-sm text-muted">{emptyMessage}</p>
    );
  }

  return (
    <>
      {/*
        CSS multi-column layout fills top-to-bottom within column 1 first,
        then column 2, then column 3 (masonry-style, packs variable aspect
        ratios without gaps). It is NOT row-major: the photo to the right of
        item 1 is not item 2, it's wherever the next column happens to start.
        A grid would give left-to-right reading order but loses the gapless
        packing.
      */}
      <div className="columns-1 gap-4 sm:columns-2 lg:columns-3">
        {photos.map((photo, index) => (
          <PhotoCard
            key={photo.key}
            photo={photo}
            revealIndex={index % 3}
            onOpen={() => (onOpenPhoto ?? setSelectedIndex)(index)}
            onToggleLike={onToggleLike ? () => onToggleLike(photo) : undefined}
          />
        ))}
      </div>
      {!onOpenPhoto && (
        <PhotoViewerDialog
          photos={photos}
          selectedIndex={selectedIndex}
          onSelect={setSelectedIndex}
          showDownload={showDownload}
          onToggleLike={onToggleLike}
        />
      )}
    </>
  );
}
