"use client";

/** A row of tabs for swapping between a handful of galleries in one click. */

import clsx from "clsx";
import { folderName, type GalleryPickerProps } from "./galleryPicker";

/** One tab per gallery, all visible at once; the current one is filled. */
export function GalleryTabs({ folders, selectedFolderId, onSelect }: GalleryPickerProps) {
  return (
    <div
      role="group"
      aria-label="Gallery"
      // A filled, outlined tray keeps the tabs readable over the scenery behind.
      // The "!" beats the unlayered border color rule in globals.css.
      className="inline-flex max-w-full flex-wrap gap-1 rounded-3xl border border-accent! bg-surface p-1"
    >
      {folders.map((folder) => {
        const active = folder.folderId === selectedFolderId;
        return (
          <button
            key={folder.folderId}
            type="button"
            aria-pressed={active}
            onClick={() => onSelect(folder.folderId)}
            className={clsx(
              "rounded-full px-4 py-1.5 text-sm transition-colors",
              active ? "bg-accent font-medium text-background" : "hover:bg-background"
            )}
          >
            {folderName(folder)}
          </button>
        );
      })}
    </div>
  );
}
