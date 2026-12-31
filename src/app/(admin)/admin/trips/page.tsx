/** Admin > Trips: add, edit and delete the trips that get their own pages. */

"use client";

import { useState } from "react";
import type { Trip } from "@/lib/api/types";
import { useTrips } from "@/lib/query/useTrips";
import { TripForm } from "./TripForm";
import { TripList } from "./TripList";

export default function AdminTripsPage() {
  const { data: trips, isError } = useTrips();
  // null: the list. "new" or a trip: the form.
  const [editing, setEditing] = useState<Trip | "new" | null>(null);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl italic">Trips</h1>
        <p className="mt-1 text-sm text-muted">Each trip gets its own page with a hero image and gallery.</p>
      </div>

      {editing ? (
        <TripForm trip={editing === "new" ? undefined : editing} onDone={() => setEditing(null)} />
      ) : (
        <>
          <button
            onClick={() => setEditing("new")}
            className="rounded-full border border-border px-4 py-1.5 text-sm hover:bg-background"
          >
            New trip
          </button>
          {isError && <p role="alert" className="text-sm text-red-500">The trips could not be loaded.</p>}
          {trips?.length === 0 && <p className="text-sm text-muted">No trips yet.</p>}
          {trips && trips.length > 0 && <TripList trips={trips} onEdit={setEditing} />}
        </>
      )}
    </div>
  );
}
