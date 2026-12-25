"use client";

import { useState } from "react";
import clsx from "clsx";
import { fetchPhotoDownloadUrl } from "@/lib/api/photos";
import type { Photo } from "@/lib/api/types";

/** Shared pill styling for the viewer's caption-bar buttons. */
export const VIEWER_BUTTON =
  "rounded-full border border-white/30 px-3 py-1 text-xs uppercase tracking-wide text-white/90 transition-colors hover:bg-white/10 disabled:opacity-50";

export function LikeButton({ liked, onToggle }: { liked?: boolean; onToggle: () => void }) {
  return (
    <button onClick={onToggle} className={clsx(VIEWER_BUTTON, liked && "border-accent bg-accent")}>
      {liked ? "♥ Liked" : "♡ Like"}
    </button>
  );
}

/** Downloads via a presigned URL; falls back to opening the image in a tab. */
export function DownloadButton({ photo }: { photo: Photo }) {
  const [downloading, setDownloading] = useState(false);

  const download = async () => {
    setDownloading(true);
    try {
      const { url, fileName } = await fetchPhotoDownloadUrl(photo.storageKey ?? photo.key);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch {
      window.open(photo.url, "_blank", "noopener,noreferrer");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <button onClick={download} disabled={downloading} className={VIEWER_BUTTON}>
      {downloading ? "Preparing…" : "Download"}
    </button>
  );
}
