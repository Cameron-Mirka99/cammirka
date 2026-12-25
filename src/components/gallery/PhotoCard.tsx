"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import type { Photo } from "@/lib/api/types";
import { getPhotoTitle } from "@/lib/photoTitle";
import { Skeleton } from "@/components/ui/Skeleton";

type PhotoCardProps = {
  photo: Photo;
  onOpen: () => void;
  priority?: boolean;
  onToggleLike?: () => void;
  /** Position within the visible row/batch (0-2); delays the reveal for a stagger. */
  revealIndex?: number;
};

export function PhotoCard({
  photo,
  onOpen,
  onToggleLike,
  revealIndex = 0,
}: PhotoCardProps) {
  const previewUrl = photo.thumbnailUrl ?? photo.url;
  const [loaded, setLoaded] = useState(false);

  // Photos uploaded after the width/height backend change know their real
  // ratio up front — no guess, no reflow once loaded. Older photos without
  // stored dimensions fall back to a guessed placeholder that's cleared
  // once the real image loads (the old behavior, still has a small reflow).
  const knownRatio =
    photo.width && photo.height ? `${photo.width} / ${photo.height}` : undefined;
  const placeholderRatio = knownRatio ?? "4 / 5";
  const aspectRatio = knownRatio ?? (!loaded ? placeholderRatio : undefined);

  return (
    <motion.button
      onClick={onOpen}
      data-lightbox-origin={photo.key}
      className="group relative mb-4 block w-full overflow-hidden rounded-sm bg-surface"
      style={aspectRatio ? { aspectRatio } : undefined}
      // Fade-up on first scroll into view; revealIndex staggers the columns.
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -6% 0px" }}
      transition={{ duration: 0.65, delay: revealIndex * 0.08, ease: [0.22, 1, 0.36, 1] }}
    >
      {!loaded && <Skeleton className="absolute inset-0" />}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={previewUrl}
        alt={getPhotoTitle(photo)}
        loading="lazy"
        decoding="async"
        onLoad={() => setLoaded(true)}
        className={`w-full object-cover transition-opacity duration-500 ease-out group-hover:scale-[1.02] ${
          loaded ? "opacity-100" : "absolute inset-0 h-full opacity-0"
        } ${knownRatio ? "h-full" : ""}`}
      />
      {onToggleLike && photo.category === "bulk" && (
        <span
          role="button"
          tabIndex={0}
          aria-label={photo.liked ? "Unlike" : "Like"}
          onClick={(e) => {
            e.stopPropagation();
            onToggleLike();
          }}
          onKeyDown={(e) => {
            if (e.key !== "Enter" && e.key !== " ") return;
            e.preventDefault();
            e.stopPropagation();
            onToggleLike();
          }}
          className={`absolute right-2 top-2 flex h-9 w-9 items-center justify-center rounded-full text-lg transition-colors ${
            photo.liked
              ? "bg-accent text-white"
              : "bg-black/40 text-white hover:bg-black/60"
          }`}
        >
          {photo.liked ? "♥" : "♡"}
        </span>
      )}
    </motion.button>
  );
}
