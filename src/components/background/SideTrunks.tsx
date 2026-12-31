/**
 * Tall trunks, branches and leaves framing both edges. Wide screens only:
 * narrower ones have no margin beside the content to hold them.
 */

import type { MotionValue } from "framer-motion";
import { Canopy } from "./Canopy";
import { FRONT_TRUNK_OPACITY, FRONT_TRUNK_PATH } from "./frontTrunk";
import type { Season } from "./season";

/**
 * The trunks behind the front one (see `frontTrunk`), drawn for the left edge.
 * Each widens down to the foot of the drawing and then runs straight on, far
 * enough to reach the bottom of a screen that is taller than the drawing.
 */
const BACK_TRUNKS = [
  { d: "M92 0L104 0L112 900L112 4000L86 4000L86 900Z", opacity: 0.4 },
  { d: "M140 0L146 0L150 900L150 4000L136 4000L136 900Z", opacity: 0.25 },
];

const BRANCHES = "M36 190Q96 214 168 160M40 470Q70 452 130 386M50 640Q80 650 118 622";

type Props = {
  season: Season | null;
  /** How far the day has gone, as gathered depth; autumn leaves drop with it. */
  depth: MotionValue<number>;
};

/**
 * One side's trunks; the right side is the same drawing mirrored. The drawing
 * is sized by its width alone, and overflows downward to the screen's edge.
 */
function TrunkColumn({ side, className, season, depth }: Props & { side: "left" | "right"; className: string }) {
  return (
    <svg
      data-side-trunk={side}
      viewBox="0 0 200 900"
      fill="var(--accent)"
      className={`absolute top-0 hidden w-[clamp(110px,12vw,280px)] overflow-visible xl:block ${className}`}
    >
      {BACK_TRUNKS.map((trunk) => (
        <path key={trunk.d} d={trunk.d} opacity={trunk.opacity} />
      ))}
      {/* Grouped so the trips page can lift this whole tree out. */}
      <g data-front-tree>
        <path d={FRONT_TRUNK_PATH} opacity={FRONT_TRUNK_OPACITY} />
        <path d={BRANCHES} fill="none" stroke="var(--accent)" strokeWidth={5} strokeLinecap="round" opacity={0.6} />
        <Canopy season={season} depth={depth} branches={BRANCHES} />
      </g>
    </svg>
  );
}

/** Both framing columns. */
export function SideTrunks(props: Props) {
  return (
    <>
      <TrunkColumn {...props} side="left" className="left-0" />
      <TrunkColumn {...props} side="right" className="right-0 -scale-x-100" />
    </>
  );
}
