/** All the trips at once, as the rings of a tree that grows every year. */

"use client";

import { useState } from "react";
import type { Trip } from "@/lib/api/types";
import { useTrips } from "@/lib/query/useTrips";
import { TextShimmer } from "@/components/motion/TextShimmer";
import { Notice } from "../Notice";
import { KnotGhost } from "./KnotGhost";
import { layoutTree, startedTrips } from "./treeLayout";
import { TreeRings } from "./TreeRings";
import { TripIndex } from "./TripIndex";
import { TripPreview } from "./TripPreview";
import { useGrowth } from "./useGrowth";
import { useKnotZoom } from "./useKnotZoom";

const HINT = "Point at a knot to see the trip.";
const EMPTY_HINT = "No trips yet. The first knot appears after the first big trip.";

function Legend() {
  return (
    <p className="mt-3 flex justify-center gap-5 text-xs text-muted">
      <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-accent-warm" />US trip</span>
      <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-accent" />Abroad</span>
    </p>
  );
}

function Tree({ trips }: { trips: Trip[] }) {
  const [active, setActive] = useState<string>();
  // Only rendered once trips have loaded in the browser, so this is the visitor's date.
  const today = new Date();
  const { rings, knots } = layoutTree(trips, today);
  const shown = startedTrips(trips, today);
  // Starts just outside the pith, so there is always a first ring to draw.
  const radius = useGrowth(rings[0]!.inner + 1, rings[rings.length - 1]!.outer);
  const { ghost, open } = useKnotZoom();

  return (
    <>
      <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div>
          <TreeRings rings={rings} knots={knots} radius={radius} active={active} onActivate={setActive} onOpen={open} />
          {shown.length > 0 && <Legend />}
          <p className="mt-2 text-center text-xs text-muted">
            Center ring {rings[0]!.year}, outer ring {rings[rings.length - 1]!.year}
          </p>
        </div>
        <TripPreview trip={shown.find((trip) => trip.slug === active)} hint={shown.length ? HINT : EMPTY_HINT} />
      </div>
      <TripIndex trips={shown} />
      {ghost && <KnotGhost ghost={ghost} />}
    </>
  );
}

export function TreeView() {
  const { data: trips, isError } = useTrips();

  return (
    <div className="mx-auto max-w-6xl px-5 pb-24 pt-24 sm:px-8">
      <header className="mb-8">
        <h1 className="font-serif text-3xl italic">Trips</h1>
        <p className="mt-1 text-sm text-muted">One ring for every year behind the camera. Each knot is a trip.</p>
      </header>
      {isError && <Notice>The trips could not be loaded.</Notice>}
      {!isError && !trips && <Notice><TextShimmer>Counting rings…</TextShimmer></Notice>}
      {trips && <Tree trips={trips} />}
    </div>
  );
}
