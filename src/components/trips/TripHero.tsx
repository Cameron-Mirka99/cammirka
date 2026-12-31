/** The large opening image of a trip page, with its name, place and dates. */

"use client";

import { useState, ViewTransition } from "react";
import type { Photo, Trip } from "@/lib/api/types";
import { Skeleton } from "@/components/ui/Skeleton";
import { TextEffect } from "@/components/motion/TextEffect";
import { heroStyle } from "./heroFocus";
import { heroTransitionName } from "./heroTransition";
import { TRIP_COLUMN } from "./tripColumn";
import { formatTripDates } from "./tripDates";

export function TripHero({ trip, photo }: { trip: Trip; photo?: Photo }) {
  const [loaded, setLoaded] = useState(false);

  return (
    <ViewTransition name={heroTransitionName(trip.slug)} share="knot-zoom" default="none">
      <section className="relative flex h-[46svh] max-h-[34rem] min-h-80 items-end overflow-hidden bg-surface">
        {photo && !loaded && <Skeleton className="absolute inset-0" />}
        {photo && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={photo.url}
            alt=""
            style={heroStyle(trip, photo)}
            // Already downloaded (a zoom from the tree): show it at once, not faded in.
            ref={(image) => {
              if (image?.complete && image.naturalWidth) setLoaded(true);
            }}
            onLoad={() => setLoaded(true)}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
              loaded ? "opacity-100" : "opacity-0"
            }`}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-black/10" />
        <div className={`relative z-10 pb-8 text-white ${TRIP_COLUMN}`}>
          <p className="text-xs uppercase tracking-[0.2em] text-white/70">{trip.place}</p>
          <TextEffect as="h1" text={trip.name} delay={0.2} className="mt-2 font-serif text-5xl italic sm:text-6xl" />
          <p className="mt-3 text-sm text-white/80">{formatTripDates(trip.startDate, trip.endDate)}</p>
        </div>
      </section>
    </ViewTransition>
  );
}
