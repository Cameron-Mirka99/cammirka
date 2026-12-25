"use client";

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import type { Photo } from "@/lib/api/types";
import { getPhotoTitle } from "@/lib/photoTitle";

type FilmstripProps = {
  photos: Photo[];
  index: number;
  onSelect: (index: number) => void;
};

/** Row of neighboring frames; the current one is ringed and kept centered. */
export function Filmstrip({ photos, index, onSelect }: FilmstripProps) {
  const currentRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    currentRef.current?.scrollIntoView?.({ inline: "center", block: "nearest", behavior: "smooth" });
  }, [index]);

  return (
    // Native scrollbar hidden; the mouse wheel scrolls the row sideways instead.
    <div
      onWheel={(e) => {
        e.currentTarget.scrollLeft += e.deltaY;
      }}
      className="flex min-w-0 shrink-0 gap-2 overflow-x-auto px-4 py-3 [scrollbar-width:none]"
    >
      {photos.map((photo, i) => (
        <button
          key={photo.key}
          ref={i === index ? currentRef : undefined}
          onClick={() => onSelect(i)}
          aria-label={getPhotoTitle(photo)}
          aria-current={i === index}
          className={`relative h-14 w-20 shrink-0 transition-opacity first:ml-auto last:mr-auto ${
            i === index ? "opacity-100" : "opacity-45 hover:opacity-80"
          }`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photo.thumbnailUrl ?? photo.url}
            alt=""
            loading="lazy"
            className="h-full w-full rounded-sm object-cover"
          />
          {i === index && (
            <motion.span
              layoutId="filmstrip-ring"
              className="absolute -inset-0.5 rounded-sm border-2 border-accent"
            />
          )}
        </button>
      ))}
    </div>
  );
}
