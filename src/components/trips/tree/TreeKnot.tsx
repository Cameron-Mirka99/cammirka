/** One trip on the tree: a knot that links to the trip's page. */

import Link from "next/link";
import type { Trip } from "@/lib/api/types";
import { formatTripDates } from "../tripDates";
import type { Knot } from "./treeLayout";

type TreeKnotProps = {
  knot: Knot;
  active: boolean;
  /** False while the growing tree has not reached this knot. */
  reached: boolean;
  onActivate: (slug: string) => void;
  onOpen: (event: React.MouseEvent, trip: Trip) => void;
};

export function TreeKnot({ knot, active, reached, onActivate, onOpen }: TreeKnotProps) {
  const { trip, x, y, size, angle } = knot;
  const count = trip.photoCount ?? 0;
  const label = `${trip.name}, ${formatTripDates(trip.startDate, trip.endDate)}, ${count} photo${count === 1 ? "" : "s"}`;

  return (
    <Link
      href={`/trips/${trip.slug}`}
      aria-label={label}
      onMouseEnter={() => onActivate(trip.slug)}
      onFocus={() => onActivate(trip.slug)}
      onClick={(event) => onOpen(event, trip)}
      // Faded, not removed, so keyboard order does not change as the tree grows.
      className={`outline-none transition-opacity duration-300 ${reached ? "opacity-100" : "pointer-events-none opacity-0"}`}
    >
      {/* Turned so the knot's long side follows the grain. */}
      <g transform={`translate(${x} ${y}) rotate(${(angle * 180) / Math.PI})`}>
        <ellipse
          rx={size}
          ry={size * 0.72}
          fill={trip.abroad ? "var(--accent)" : "var(--accent-warm)"}
          stroke="var(--foreground)"
          strokeWidth={active ? 2.5 : 1}
        />
        <ellipse rx={size * 0.45} ry={size * 0.3} fill="none" stroke="var(--surface)" strokeWidth={1.2} />
      </g>
    </Link>
  );
}
