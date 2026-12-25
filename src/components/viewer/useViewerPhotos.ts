"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchPublicPhotos } from "@/lib/api/photos";
import { getPhotoSequence } from "./photoSequence";

/**
 * Upper bound for the lookup request. A backend that understands `key`
 * returns just that photo; an older deployment ignores it and returns up to
 * this many, which we search. Either way we match on key, never trust order.
 */
const LOOKUP_LIMIT = 500;
const STRIP_COUNT = 24;

/** The photo list the viewer should show when opened on `key`. */
export function useViewerPhotos(key: string) {
  // Read once: the sequence is fixed for the lifetime of this viewer.
  const [remembered] = useState(() => getPhotoSequence(key));

  const direct = useQuery({
    queryKey: ["viewer-photos", key],
    enabled: !remembered,
    staleTime: 5 * 60_000,
    queryFn: async () => {
      const [lookup, newest] = await Promise.all([
        fetchPublicPhotos({ key, limit: LOOKUP_LIMIT }),
        fetchPublicPhotos({ limit: STRIP_COUNT, sort: "newest" }),
      ]);
      const match = lookup.photos.find((p) => p.key === key);
      if (!match) return [];
      return [match, ...newest.photos.filter((p) => p.key !== key)];
    },
  });

  const photos = remembered ?? direct.data ?? [];
  return { photos, loading: !remembered && direct.isLoading };
}
