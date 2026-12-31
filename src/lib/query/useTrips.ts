/** Queries and changes for trips and their photos. */

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchPublicPhotos } from "@/lib/api/photos";
import { deleteTrip, fetchTrips, saveTrip } from "@/lib/api/trips";
import { queryKeys } from "./keys";

/** A trip gallery is one page, so this is the most photos it can show. */
const TRIP_PHOTO_LIMIT = 500;

/** Every trip, newest first. */
export function useTrips() {
  return useQuery({
    queryKey: queryKeys.trips,
    queryFn: async () => (await fetchTrips()).trips,
    staleTime: 5 * 60_000,
  });
}

/** A trip's public photos in the order they were taken. Idle without a tag. */
export function useTripPhotos(tag: string | undefined) {
  return useQuery({
    queryKey: queryKeys.tripPhotos(tag ?? ""),
    queryFn: async () => (await fetchPublicPhotos({ tag, sort: "captured", limit: TRIP_PHOTO_LIMIT })).photos,
    // Without a tag the route would return every public photo.
    enabled: Boolean(tag),
    staleTime: 5 * 60_000,
  });
}

export function useSaveTrip() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: saveTrip,
    onSuccess: () => {
      client.invalidateQueries({ queryKey: queryKeys.trips });
      // Saving a trip can create its tag.
      client.invalidateQueries({ queryKey: queryKeys.tagsPublic });
    },
  });
}

export function useDeleteTrip() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: deleteTrip,
    onSuccess: () => client.invalidateQueries({ queryKey: queryKeys.trips }),
  });
}
