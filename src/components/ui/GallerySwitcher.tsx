"use client";

/** Picks the gallery control that suits how many galleries there are. */

import { FolderSelector } from "./FolderSelector";
import { GalleryTabs } from "./GalleryTabs";
import type { GalleryPickerProps } from "./galleryPicker";

/** The most galleries shown as tabs; more than this gets the searchable list. */
export const MAX_TABS = 4;

/** Tabs for a few galleries, a searchable dropdown for many. */
export function GallerySwitcher(props: GalleryPickerProps) {
  return props.folders.length <= MAX_TABS ? <GalleryTabs {...props} /> : <FolderSelector {...props} />;
}
