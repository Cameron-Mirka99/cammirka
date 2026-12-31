/** One trip on the tree: a knot that links to the trip's page. */

import Link from "next/link";
import { formatTripDates } from "../tripDates";
import type { Knot } from "./treeLayout";

type TreeKnotProps = { knot: Knot; active: boolean; onActivate: (slug: string) => void };

export function TreeKnot({ knot, active, onActivate }: TreeKnotProps) {
  const { trip, x, y, size, angle } = knot;
  const count = trip.photoCount ?? 0;
  const label = `${trip.name}, ${formatTripDates(trip.startDate, trip.endDate)}, ${count} photo${count === 1 ? "" : "s"}`;

  return (
    <Link
      href={`/trips/${trip.slug}`}
      aria-label={label}
      onMouseEnter={() => onActivate(trip.slug)}
      onFocus={() => onActivate(trip.slug)}
      className="outline-none"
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
