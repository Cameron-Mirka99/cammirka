"use client";

import { useState } from "react";
import Link from "next/link";
import type { Photo } from "@/lib/api/types";
import { getPhotoTitle } from "@/lib/photoTitle";

type ViewerInfoProps = {
  photo: Photo;
  index: number;
  count: number;
  loupe: boolean;
  onToggleLoupe: () => void;
};

const BUTTON =
  "rounded-full border border-white/30 px-3 py-1 text-xs uppercase tracking-wide text-white/90 transition-colors hover:bg-white/10";

/** Caption bar: title, tags (link into the archive), loupe and share. */
export function ViewerInfo({ photo, index, count, loupe, onToggleLoupe }: ViewerInfoProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const copyLink = async () => {
    // Drop the tag filter query: the link should point at the photo itself.
    await navigator.clipboard.writeText(window.location.origin + window.location.pathname);
    setCopiedKey(photo.key);
  };

  return (
    <div className="flex flex-wrap items-end justify-between gap-3 px-5 pt-3 text-white">
      <div className="min-w-0">
        <h1 className="truncate font-serif text-xl italic">{getPhotoTitle(photo)}</h1>
        <p className="mt-1 flex flex-wrap gap-x-3 text-xs uppercase tracking-[0.2em] text-white/60">
          <span>
            Frame {index + 1} of {count}
          </span>
          {photo.tags?.map((tag) => (
            <Link key={tag} href={`/archive?tag=${encodeURIComponent(tag)}`} className="hover:text-white">
              {tag}
            </Link>
          ))}
        </p>
      </div>
      <div className="flex gap-3">
        <button onClick={onToggleLoupe} aria-pressed={loupe} className={`${BUTTON} ${loupe ? "bg-white/20" : ""}`}>
          Loupe (L)
        </button>
        <button onClick={copyLink} className={BUTTON}>
          {copiedKey === photo.key ? "Link copied" : "Copy link"}
        </button>
      </div>
    </div>
  );
}
