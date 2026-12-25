"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import type { Photo } from "@/lib/api/types";
import { getPhotoTitle } from "@/lib/photoTitle";
import { CameraDetails } from "./CameraDetails";
import { VIEWER_BUTTON } from "./ViewerActions";
import { formatCaptureDate } from "./cameraText";

type ViewerPanelProps = {
  photo: Photo;
  index: number;
  count: number;
  loupe: boolean;
  onToggleLoupe: () => void;
  /** Private gallery: no share link, and tags don't link to the archive. */
  isPrivate?: boolean;
  /** Extra buttons (like, download). */
  actions?: ReactNode;
};

function Tags({ tags, isPrivate }: { tags: string[]; isPrivate?: boolean }) {
  if (tags.length === 0) return null;
  return (
    <p className="flex flex-wrap gap-x-3 gap-y-1 text-xs uppercase tracking-[0.2em] text-white/60">
      {tags.map((tag) =>
        isPrivate ? (
          <span key={tag}>{tag}</span>
        ) : (
          <Link key={tag} href={`/archive?tag=${encodeURIComponent(tag)}`} className="hover:text-white">
            {tag}
          </Link>
        )
      )}
    </p>
  );
}

function CopyLinkButton({ photoKey }: { photoKey: string }) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const copyLink = async () => {
    // Drop the tag filter query: the link should point at the photo itself.
    await navigator.clipboard.writeText(window.location.origin + window.location.pathname);
    setCopiedKey(photoKey);
  };

  return (
    <button onClick={copyLink} className={VIEWER_BUTTON}>
      {copiedKey === photoKey ? "Link copied" : "Copy link"}
    </button>
  );
}

/** Placard beside the photo (below it on phones): title, camera list, actions. */
export function ViewerPanel(props: ViewerPanelProps) {
  const { photo, index, count, loupe, onToggleLoupe, isPrivate, actions } = props;
  const captured = formatCaptureDate(photo.camera?.capturedOn);

  return (
    <aside className="flex shrink-0 flex-col gap-6 px-5 py-4 text-white md:w-72 md:overflow-y-auto md:border-l md:border-white/10 md:pt-14 lg:w-80">
      <header className="space-y-2">
        <h1 className="break-words font-serif text-2xl italic">{getPhotoTitle(photo)}</h1>
        {captured && <p className="text-sm text-white/80">{captured}</p>}
        <p className="text-xs uppercase tracking-[0.2em] text-white/50">
          Frame {index + 1} of {count}
        </p>
        <Tags tags={photo.tags ?? []} isPrivate={isPrivate} />
      </header>
      <CameraDetails info={photo.camera} />
      <div className="flex flex-wrap gap-3">
        <button onClick={onToggleLoupe} aria-pressed={loupe} className={`${VIEWER_BUTTON} ${loupe ? "bg-white/20" : ""}`}>
          Loupe (L)
        </button>
        {!isPrivate && <CopyLinkButton photoKey={photo.key} />}
        {actions}
      </div>
    </aside>
  );
}
