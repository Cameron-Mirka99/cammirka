/** Every trip as plain links: easier than knots on phones and keyboards. */

import Link from "next/link";
import type { Trip } from "@/lib/api/types";
import { formatTripDates } from "../tripDates";

export function TripIndex({ trips }: { trips: Trip[] }) {
  if (trips.length === 0) return null;
  return (
    <section aria-label="All trips" className="mt-12">
      <ul className="divide-y divide-border border-y border-border bg-background/70">
        {trips.map((trip) => (
          <li key={trip.slug}>
            <Link href={`/trips/${trip.slug}`} className="flex flex-wrap items-baseline justify-between gap-2 px-2 py-4 hover:text-accent">
              <span className="font-serif text-lg italic">{trip.name}</span>
              <span className="text-xs text-muted">
                {trip.place} · {formatTripDates(trip.startDate, trip.endDate)}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
