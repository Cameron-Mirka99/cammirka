"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import * as Dialog from "@radix-ui/react-dialog";
import Link from "next/link";
import { getPhotoTitle } from "@/lib/photoTitle";
import { TextShimmer } from "@/components/motion/TextShimmer";
import { PhotoViewer } from "./PhotoViewer";
import { keyFromSegments, photoHref } from "./photoSequence";
import { useViewerPhotos } from "./useViewerPhotos";

/**
 * The photos to show and which one is current. The route's key only picks the
 * starting photo. Stepping afterwards updates state and rewrites the URL with
 * the native History API: router.replace would load a new route and remount
 * the whole viewer. "Back" still leaves the viewer in one go.
 */
function useCurrentPhoto() {
  const params = useParams<{ key: string[] }>();
  const [startKey] = useState(() => keyFromSegments(params.key ?? []));
  const { photos, loading } = useViewerPhotos(startKey);
  const [currentKey, setCurrentKey] = useState(startKey);
  const index = photos.findIndex((p) => p.key === currentKey);

  const select = (next: number) => {
    const { key } = photos[next]!;
    setCurrentKey(key);
    window.history.replaceState(null, "", photoHref(key, window.location.search));
  };
  return { photos, index, loading, select };
}

/** Viewer as a dialog over the archive (client-side navigation). */
export function PhotoModal() {
  const router = useRouter();
  const { photos, index, select } = useCurrentPhoto();
  const close = () => router.back();
  const photo = photos[index];

  return (
    <Dialog.Root open onOpenChange={(next) => !next && close()}>
      <Dialog.Portal>
        <Dialog.Content
          aria-describedby={undefined}
          onEscapeKeyDown={(e) => photo && e.preventDefault()}
          className="fixed inset-0 z-[100] h-dvh w-dvw outline-none">
          <Dialog.Title className="sr-only">{photo ? getPhotoTitle(photo) : "Photo viewer"}</Dialog.Title>
          {photo && <PhotoViewer photos={photos} index={index} onSelect={select} onClose={close} morph />}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/** Viewer as its own page (shared link or reload). */
export function PhotoPage() {
  const router = useRouter();
  const { photos, index, loading, select } = useCurrentPhoto();

  if (index >= 0) {
    return (
      <div className="h-dvh pt-16">
        <PhotoViewer
          photos={photos}
          index={index}
          onSelect={select}
          onClose={() => router.push("/archive")}
        />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 text-sm text-muted">
      {loading ? (
        <TextShimmer>Loading photo…</TextShimmer>
      ) : (
        <>
          <p>This photo could not be found.</p>
          <Link href="/archive" className="underline underline-offset-4">
            View the Archive
          </Link>
        </>
      )}
    </div>
  );
}
