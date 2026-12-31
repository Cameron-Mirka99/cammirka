/** The trunk cross-section: a ring for each year, a knot for each trip. */

import type { Ref } from "react";
import { ringPath } from "./ringPath";
import { TreeKnot } from "./TreeKnot";
import { BARK_WIDTH, CENTER, grownTo, VIEW_SIZE, type Knot, type Ring } from "./treeLayout";
import type { Trip } from "@/lib/api/types";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTH_RADIUS = 188;

/** Month names around the trunk, showing where in the year a knot falls. */
function Months() {
  return (
    <g aria-hidden className="fill-muted text-[11px]">
      {MONTHS.map((month, index) => {
        const angle = ((index + 0.5) / 12) * Math.PI * 2;
        return (
          <text key={month} x={CENTER + MONTH_RADIUS * Math.sin(angle)} y={CENTER - MONTH_RADIUS * Math.cos(angle)} dy="0.35em" textAnchor="middle">
            {month}
          </text>
        );
      })}
    </g>
  );
}

/** The bark circle, when it is wider than the wood grown so far. */
type Stump = { radius: number; seed: number };

/** Alternating light and dark wood, with bark around the newest ring. */
function Wood({ rings, stump, isHidden }: { rings: Ring[]; stump?: Stump; isHidden?: boolean }) {
  const { radius: edge, seed } = stump ?? { radius: rings[rings.length - 1]!.outer, seed: rings.length };
  return (
    <g stroke="var(--accent-warm)" opacity={isHidden ? 0 : 1}>
      {/* Solid backing, so the woodland behind the page cannot show through. */}
      <path d={ringPath(edge, seed)} fill="var(--surface)" stroke="none" />
      {rings.map((ring, index) => (
        <path
          key={ring.year}
          d={ringPath(ring.outer, index + 1) + ringPath(ring.inner, index)}
          fillRule="evenodd"
          fill="var(--accent-warm)"
          fillOpacity={index % 2 ? 0.28 : 0.14}
          strokeOpacity={0.7}
        >
          <title>{ring.year}</title>
        </path>
      ))}
      <path d={ringPath(edge + BARK_WIDTH / 2, seed)} fill="none" strokeWidth={BARK_WIDTH} />
      <circle cx={CENTER} cy={CENTER} r={3} fill="var(--accent-warm)" stroke="none" />
    </g>
  );
}

export type TreeRingsProps = {
  rings: Ring[];
  knots: Knot[];
  /** How far out the tree has grown. */
  radius: number;
  active?: string;
  onActivate: (slug: string) => void;
  onOpen: (event: React.MouseEvent, trip: Trip) => void;
  stump?: Stump;
  /** True while the side tree is still on its way: the wood is not there yet. */
  isAwaitingTrunk?: boolean;
  drawingRef?: Ref<SVGSVGElement>;
};

export function TreeRings({ drawingRef, stump, isAwaitingTrunk, ...tree }: TreeRingsProps) {
  const { rings, knots, radius, active, onActivate, onOpen } = tree;
  const years = `${rings[0]!.year} to ${rings[rings.length - 1]!.year}`;
  return (
    <svg
      ref={drawingRef}
      // Tells the backdrop its right-hand tree is here now (see globals.css).
      data-holds-trunk
      viewBox={`0 0 ${VIEW_SIZE} ${VIEW_SIZE}`}
      className="mx-auto w-full max-w-2xl"
      role="group"
      aria-label={`Tree rings, one for each year from ${years}`}
    >
      <Wood rings={grownTo(rings, radius)} stump={stump} isHidden={isAwaitingTrunk} />
      <Months />
      {knots.map((knot) => (
        <TreeKnot
          key={knot.trip.slug}
          knot={knot}
          active={knot.trip.slug === active}
          reached={Math.hypot(knot.x - CENTER, knot.y - CENTER) <= radius}
          onActivate={onActivate}
          onOpen={onOpen}
        />
      ))}
    </svg>
  );
}
