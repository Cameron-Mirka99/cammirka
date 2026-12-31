/** Everything on a trip's page: hero, introduction and gallery. */

"use client";

import Link from "next/link";
import type { Photo, Trip } from "@/lib/api/types";
import { PhotoGrid } from "@/components/gallery/PhotoGrid";
import { useTripPhotos, useTrips } from "@/lib/query/useTrips";
import { TextShimmer } from "@/components/motion/TextShimmer";
import { Notice } from "./Notice";
import { pickHero } from "./pickHero";
import { TRIP_COLUMN } from "./tripColumn";
import { TripHero } from "./TripHero";
import { TripIntro } from "./TripIntro";

function Gallery({ photos, failed }: { photos?: Photo[]; failed: boolean }) {
  if (failed) return <Notice>The photos from this trip could not be loaded.</Notice>;
  if (!photos) return <Notice><TextShimmer>Loading photos…</TextShimmer></Notice>;
  // The same grid as the Archive. It fills column by column.
  return <PhotoGrid photos={photos} emptyMessage="No photos from this trip yet." />;
}

function TripPage({ trip }: { trip: Trip }) {
  const { data: photos, isError } = useTripPhotos(trip.tag);
  const hero = pickHero(trip, photos);

  return (
    <div className="pb-24">
      <TripHero trip={trip} photo={hero} />
      <div className={`${TRIP_COLUMN} space-y-10 pt-10`}>
        {trip.intro && <TripIntro html={trip.intro} />}
        <section aria-label="Photos">
          <Gallery photos={photos} failed={isError} />
        </section>
      </div>
      <p className="mt-12 text-center text-sm">
        <Link href="/trips" className="underline-offset-4 hover:underline">All trips</Link>
      </p>
    </div>
  );
}

export function TripView({ slug }: { slug: string }) {
  const { data: trips, isError } = useTrips();
  if (isError) return <Notice>This trip could not be loaded.</Notice>;
  if (!trips) return <Notice><TextShimmer>Loading trip…</TextShimmer></Notice>;

  const trip = trips.find((candidate) => candidate.slug === slug);
  return trip ? <TripPage trip={trip} /> : <Notice>There is no trip at this address.</Notice>;
}
