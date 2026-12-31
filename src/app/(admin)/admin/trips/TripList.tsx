/** The saved trips, with links to view, edit and delete each. */

"use client";

import Link from "next/link";
import type { Trip } from "@/lib/api/types";
import { usePublicTags } from "@/lib/query/useTags";
import { useDeleteTrip } from "@/lib/query/useTrips";
import { buildTagKey } from "@/lib/tagUtils";
import { formatTripDates } from "@/components/trips/tripDates";

const BUTTON = "rounded-full bg-surface px-2.5 py-1 text-xs uppercase tracking-wide hover:bg-border disabled:opacity-40";

/** Warns when a renamed or deleted tag has left a trip without photos. */
function TagStatus({ tag }: { tag: string }) {
  const { data: tags } = usePublicTags();
  if (!tags) return null;
  const match = tags.find((candidate) => candidate.tagKey === buildTagKey(tag));
  if (!match) return <span className="text-red-500">Tag “{tag}” is missing. Edit the trip to pick one.</span>;
  const count = match.count ?? 0;
  return <span>{count} photo{count === 1 ? "" : "s"} tagged “{tag}”</span>;
}

export function TripList({ trips, onEdit }: { trips: Trip[]; onEdit: (trip: Trip) => void }) {
  const remove = useDeleteTrip();
  const confirmDelete = (trip: Trip) => {
    if (window.confirm(`Delete the trip “${trip.name}”? Its photos and tag stay.`)) remove.mutate(trip.slug);
  };

  return (
    <>
      {remove.isError && <p role="alert" className="text-sm text-red-500">{remove.error.message}</p>}
      <ul className="divide-y divide-border border-y border-border">
        {trips.map((trip) => (
          <li key={trip.slug} className="flex flex-wrap items-center justify-between gap-3 py-3">
            <div>
              <p className="text-sm">{trip.name}</p>
              <p className="text-xs text-muted">
                {formatTripDates(trip.startDate, trip.endDate)} · <TagStatus tag={trip.tag} />
              </p>
            </div>
            <div className="flex gap-2">
              <Link href={`/trips/${trip.slug}`} className={BUTTON}>View</Link>
              <button onClick={() => onEdit(trip)} className={BUTTON}>Edit</button>
              <button onClick={() => confirmDelete(trip)} disabled={remove.isPending} className={BUTTON}>Delete</button>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
