/** Everything on a trip's page: hero, introduction and gallery. */

"use client";

import type { Photo, Trip } from "@/lib/api/types";
import { useTripPhotos, useTrips } from "@/lib/query/useTrips";
import { TextShimmer } from "@/components/motion/TextShimmer";
import { TripGallery } from "./TripGallery";
import { TripHero } from "./TripHero";

/** A line shown in place of the page while there is nothing to show. */
function Notice({ children }: { children: React.ReactNode }) {
  return <p className="px-5 py-40 text-center text-sm text-muted">{children}</p>;
}

function Gallery({ photos, failed }: { photos?: Photo[]; failed: boolean }) {
  if (failed) return <Notice>The photos from this trip could not be loaded.</Notice>;
  if (!photos) return <Notice><TextShimmer>Loading photos…</TextShimmer></Notice>;
  if (photos.length === 0) return <Notice>No photos from this trip yet.</Notice>;
  return <TripGallery photos={photos} />;
}

function TripPage({ trip }: { trip: Trip }) {
  const { data: photos, isError } = useTripPhotos(trip.tag);
  const hero = photos?.find((photo) => photo.key === trip.heroKey) ?? photos?.[0];

  return (
    <div className="pb-24">
      <TripHero trip={trip} photo={hero} />
      {trip.intro && (
        <p className="mx-auto max-w-2xl whitespace-pre-line px-5 pt-16 font-serif text-lg leading-relaxed sm:px-8">
          {trip.intro}
        </p>
      )}
      <section aria-label="Photos" className="mx-auto max-w-6xl px-5 pt-12 sm:px-8">
        <Gallery photos={photos} failed={isError} />
      </section>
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
