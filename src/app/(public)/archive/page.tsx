"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import clsx from "clsx";
import { motion } from "framer-motion";
import type { Photo } from "@/lib/api/types";
import { fetchPublicPhotos } from "@/lib/api/photos";
import { usePhotoFeed } from "@/lib/query/usePhotoFeed";
import { useSecondaryTags } from "@/lib/query/useTags";
import { PhotoGrid } from "@/components/gallery/PhotoGrid";
import { NewestStrip } from "@/components/gallery/NewestStrip";
import { MoreTagsMenu } from "@/components/ui/MoreTagsMenu";
import { photoHref, setPhotoSequence } from "@/components/viewer/photoSequence";
import { SlidingNumber } from "@/components/motion/SlidingNumber";
import { TextShimmer } from "@/components/motion/TextShimmer";
import { GlowEffect } from "@/components/motion/GlowEffect";

const NEWEST_COUNT = 8;

export default function ArchivePage() {
  return (
    <Suspense fallback={null}>
      <ArchiveContent />
    </Suspense>
  );
}

function useNewestPhotos(tag?: string) {
  return useQuery({
    queryKey: ["archive-newest", tag ?? null],
    queryFn: async () =>
      (await fetchPublicPhotos({ limit: NEWEST_COUNT, sort: "newest", tag })).photos,
    staleTime: 60_000,
  });
}

function ArchiveContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const tag = searchParams.get("tag") ?? undefined;

  const { data: newestPhotos = [] } = useNewestPhotos(tag);
  // A partial page means this tag has too few photos overall to justify a
  // separate Newest strip — hiding it keeps those photos in the main grid
  // instead of stranding them in an almost-empty section.
  const [forceHideNewest, setForceHideNewest] = useState(false);
  const showNewest = newestPhotos.length === NEWEST_COUNT && !forceHideNewest;
  const newestKeys = showNewest ? newestPhotos.map((p) => p.key) : [];

  const { photos, loading, loadingMore, hasMore, loadMore } = usePhotoFeed(
    fetchPublicPhotos,
    tag,
    newestKeys
  );

  // Reset the override on tag change, then catch the remaining edge case: a
  // full Newest page (exactly NEWEST_COUNT total photos) that still leaves
  // the main grid empty.
  useEffect(() => {
    setForceHideNewest(false);
  }, [tag]);
  useEffect(() => {
    if (!loading && showNewest && photos.length === 0 && !hasMore) {
      setForceHideNewest(true);
    }
  }, [loading, showNewest, photos.length, hasMore]);
  const { mainTags, secondaryTags } = useSecondaryTags();

  // Open the routed viewer. The query string rides along so the tag filter
  // (and therefore the grid behind the modal) does not change.
  const openPhoto = (list: Photo[], index: number) => {
    setPhotoSequence(list);
    router.push(photoHref(list[index]!.key, window.location.search), { scroll: false });
  };

  const applyTag = (next?: string) => {
    const params = new URLSearchParams(searchParams);
    if (next) params.set("tag", next);
    else params.delete("tag");
    router.push(`/archive${params.size ? `?${params}` : ""}`);
  };

  return (
    <div className="mx-auto max-w-6xl px-5 pb-24 pt-20 sm:px-8 xl:max-w-none xl:w-[clamp(1152px,82vw,2560px)]">
      <header className="mb-2 flex items-baseline gap-4">
        <h1 className="font-serif text-3xl italic">Archive</h1>
        <p className="text-sm text-muted">
          <SlidingNumber value={photos.length} /> frame
          {photos.length === 1 ? "" : "s"}
          {tag ? ` tagged "${tag}"` : ""}
        </p>
      </header>

      <div className="sticky top-16 z-30 -mx-5 mb-5 flex gap-2 overflow-x-auto bg-background/60 px-5 py-3 backdrop-blur-lg sm:-mx-8 sm:px-8">
        <TagPill active={!tag} label="All" onClick={() => applyTag(undefined)} />
        {mainTags.map((t) => (
          <TagPill
            key={t.tagKey}
            active={tag === t.label}
            label={t.label}
            onClick={() => applyTag(t.label)}
          />
        ))}
        <MoreTagsMenu tags={secondaryTags} activeTag={tag} onSelect={applyTag} />
      </div>

      {showNewest && (
        <section className="mb-10">
          <h2 className="mb-4 font-serif text-xl italic text-foreground">
            Newest
          </h2>
          <NewestStrip
            key={tag ?? "all"}
            photos={newestPhotos}
            onOpen={(index) => openPhoto(newestPhotos, index)}
          />
        </section>
      )}

      {loading ? (
        <p className="py-24 text-center text-sm">
          <TextShimmer>Preparing archive…</TextShimmer>
        </p>
      ) : (
        <PhotoGrid photos={photos} onOpenPhoto={(index) => openPhoto(photos, index)} />
      )}

      {!loading && hasMore && (
        <div className="mt-10 flex justify-center">
          <span className="group relative inline-flex">
            <GlowEffect />
            <button
              onClick={loadMore}
              disabled={loadingMore}
              className="relative rounded-full border border-border bg-background px-6 py-2 text-sm uppercase tracking-wide transition-colors hover:bg-surface disabled:opacity-50"
            >
              {loadingMore ? <TextShimmer>Loading…</TextShimmer> : "Load more"}
            </button>
          </span>
        </div>
      )}
      {!loading && !hasMore && photos.length > 0 && (
        <p className="mt-10 text-center text-xs uppercase tracking-wide text-muted">
          End of archive
        </p>
      )}
    </div>
  );
}

function TagPill({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={clsx(
        "relative shrink-0 rounded-full border px-4 py-1.5 text-sm transition-colors",
        active
          ? "border-accent text-white"
          : "border-border text-foreground hover:bg-surface"
      )}
    >
      {/* Shared layoutId: the filled pill slides to whichever tag is active. */}
      {active && (
        <motion.span
          layoutId="archive-tag-pill"
          className="absolute -inset-px rounded-full bg-accent"
          transition={{ type: "spring", stiffness: 420, damping: 34 }}
        />
      )}
      <span className="relative">{label}</span>
    </button>
  );
}
