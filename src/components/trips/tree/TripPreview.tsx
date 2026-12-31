/** The hero image and facts of the knot being pointed at. */

"use client";

import Link from "next/link";
import type { Trip } from "@/lib/api/types";
import { useTripPhotos } from "@/lib/query/useTrips";
import { heroStyle } from "../heroFocus";
import { pickHero } from "../pickHero";
import { formatTripDates } from "../tripDates";

/** Also fetches the trip's photos early, so its page opens at once. */
function HeroThumbnail({ trip }: { trip: Trip }) {
  const { data: photos } = useTripPhotos(trip.tag);
  const hero = pickHero(trip, photos);
  if (!hero) return <div className="aspect-[3/2] bg-background" />;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={hero.thumbnailUrl ?? hero.url} alt="" style={heroStyle(trip, hero)} className="aspect-[3/2] w-full object-cover" />
  );
}

export function TripPreview({ trip, hint }: { trip?: Trip; hint: string }) {
  return (
    <div aria-live="polite" className="overflow-hidden rounded-lg border border-border bg-surface">
      {!trip && <p className="p-5 text-sm text-muted">{hint}</p>}
      {trip && (
        <>
          <HeroThumbnail key={trip.slug} trip={trip} />
          <div className="space-y-1 p-5">
            <p className="text-xs uppercase tracking-[0.2em] text-muted">{trip.place}</p>
            <h2 className="font-serif text-2xl italic">{trip.name}</h2>
            <p className="text-sm text-muted">
              {formatTripDates(trip.startDate, trip.endDate)} · {trip.photoCount ?? 0} photos
            </p>
            <Link href={`/trips/${trip.slug}`} className="inline-block pt-2 text-sm underline-offset-4 hover:underline">
              Open trip
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
