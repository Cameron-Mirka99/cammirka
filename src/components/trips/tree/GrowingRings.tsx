/** The rings with their entrance: the side tree arriving, then the years growing. */

"use client";

import { useRef } from "react";
import { TreeRings, type TreeRingsProps } from "./TreeRings";
import { BARK_WIDTH } from "./treeLayout";
import { TrunkTraveller } from "./TrunkTraveller";
import { useGrowth } from "./useGrowth";
import { useTrunkArrival } from "./useTrunkArrival";

/** Growing inside a trunk that has just arrived is quicker: the trip took time too. */
const STUMP_GROW_SECONDS = 1.2;

type GrowingRingsProps = Pick<TreeRingsProps, "rings" | "knots" | "active" | "onActivate" | "onOpen">;

export function GrowingRings(props: GrowingRingsProps) {
  const { rings } = props;
  const drawing = useRef<SVGSVGElement>(null);
  const { trunk, isTravelling, arrive } = useTrunkArrival();
  const edge = rings[rings.length - 1]!.outer;
  // Starts just outside the pith, so there is always a first ring to draw.
  const radius = useGrowth(rings[0]!.inner + 1, edge, {
    isWaiting: isTravelling,
    seconds: trunk ? STUMP_GROW_SECONDS : undefined,
  });
  // A trunk that travelled here is already full width; the years fill it in.
  const stump = trunk ? { radius: edge, seed: rings.length } : undefined;

  return (
    <>
      <TreeRings {...props} radius={radius} stump={stump} isAwaitingTrunk={isTravelling} drawingRef={drawing} />
      {trunk && isTravelling && (
        <TrunkTraveller
          trunk={trunk}
          bark={{ radius: edge + BARK_WIDTH / 2, width: BARK_WIDTH, seed: rings.length }}
          target={drawing}
          onArrive={arrive}
        />
      )}
    </>
  );
}
