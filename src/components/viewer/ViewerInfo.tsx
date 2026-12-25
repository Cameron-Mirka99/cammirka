"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import type { Photo } from "@/lib/api/types";
import { getPhotoTitle } from "@/lib/photoTitle";
import { VIEWER_BUTTON } from "./ViewerActions";
import { formatCaptureDate, formatSettings } from "./cameraText";

type ViewerInfoProps = {
  photo: Photo;
  index: number;
  count: number;
  loupe: boolean;
  onToggleLoupe: () => void;
  isPrivate?: boolean;
  actions?: ReactNode;
};

/** Caption bar: title, tags, loupe, and share or gallery actions. */
export function ViewerInfo(props: ViewerInfoProps) {
  const { photo, index, count, loupe, onToggleLoupe, isPrivate, actions } = props;
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [showDetails, setShowDetails] = useState(false);
  const captured = formatCaptureDate(photo.camera?.capturedOn);
  const settings = formatSettings(photo.camera);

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
          {captured && <span>{captured}</span>}
          {photo.tags?.map((tag) =>
            isPrivate ? (
              <span key={tag}>{tag}</span>
            ) : (
              <Link key={tag} href={`/archive?tag=${encodeURIComponent(tag)}`} className="hover:text-white">
                {tag}
              </Link>
            )
          )}
        </p>
        {showDetails && settings && <p className="mt-2 text-xs text-white/80">{settings}</p>}
      </div>
      <div className="flex flex-wrap gap-3">
        {settings && (
          <button
            onClick={() => setShowDetails((v) => !v)}
            aria-expanded={showDetails}
            className={VIEWER_BUTTON}
          >
            Details
          </button>
        )}
        <button onClick={onToggleLoupe} aria-pressed={loupe} className={`${VIEWER_BUTTON} ${loupe ? "bg-white/20" : ""}`}>
          Loupe (L)
        </button>
        {!isPrivate && (
          <button onClick={copyLink} className={VIEWER_BUTTON}>
            {copiedKey === photo.key ? "Link copied" : "Copy link"}
          </button>
        )}
        {actions}
      </div>
    </div>
  );
}
