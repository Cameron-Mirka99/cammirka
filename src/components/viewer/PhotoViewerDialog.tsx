"use client";

import * as Dialog from "@radix-ui/react-dialog";
import type { Photo } from "@/lib/api/types";
import { getPhotoTitle } from "@/lib/photoTitle";
import { PhotoViewer } from "./PhotoViewer";
import { DownloadButton, LikeButton } from "./ViewerActions";

type PhotoViewerDialogProps = {
  photos: Photo[];
  selectedIndex: number | null;
  onSelect: (index: number | null) => void;
  showDownload?: boolean;
  onToggleLike?: (photo: Photo) => void;
};

/**
 * The viewer for private galleries: same look as the archive's, but held in
 * component state instead of a URL so it always reflects the page's live
 * photo list (likes, "Liked only" filter).
 */
export function PhotoViewerDialog(props: PhotoViewerDialogProps) {
  const { photos, selectedIndex, onSelect, showDownload, onToggleLike } = props;
  if (selectedIndex === null || photos.length === 0) return null;

  // Unliking under "Liked only" removes a photo; stay within the list.
  const index = Math.min(selectedIndex, photos.length - 1);
  const photo = photos[index]!;

  return (
    <Dialog.Root open onOpenChange={(next) => !next && onSelect(null)}>
      <Dialog.Portal>
        {/* Escape is handled by the viewer, so the return animation plays. */}
        <Dialog.Content
          aria-describedby={undefined}
          onEscapeKeyDown={(e) => e.preventDefault()}
          className="fixed inset-0 z-[100] h-dvh w-dvw outline-none"
        >
          <Dialog.Title className="sr-only">{getPhotoTitle(photo)}</Dialog.Title>
          <PhotoViewer
            photos={photos}
            index={index}
            onSelect={onSelect}
            onClose={() => onSelect(null)}
            morph
            isPrivate
            actions={
              <>
                {onToggleLike && photo.category === "bulk" && (
                  <LikeButton liked={photo.liked} onToggle={() => onToggleLike(photo)} />
                )}
                {showDownload && <DownloadButton key={photo.key} photo={photo} />}
              </>
            }
          />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
