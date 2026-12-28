/**
 * Tall trunks, branches and leaves framing both edges. Wide screens only:
 * narrower ones have no margin beside the content to hold them.
 */

/** Trunk outlines, front to back, drawn for the left edge. */
const TRUNKS = [
  { d: "M18 0L46 0L58 900L4 900Z", opacity: 0.7 },
  { d: "M92 0L104 0L112 900L86 900Z", opacity: 0.4 },
  { d: "M140 0L146 0L150 900L136 900Z", opacity: 0.25 },
];

const BRANCHES = "M36 190Q96 214 168 160M40 470Q70 452 130 386M50 640Q80 650 118 622";

/** Scattered canopy leaves; fixed positions so every render matches. */
const LEAVES = Array.from({ length: 56 }, (_, i) => ({
  x: (i * 47) % 188,
  y: (i * 29) % 150,
  angle: (i * 41) % 180,
}));

/** One side's trunks; the right side is the same drawing mirrored. */
function TrunkColumn({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 200 900"
      preserveAspectRatio="xMinYMin slice"
      fill="var(--accent)"
      className={`absolute inset-y-0 hidden w-[clamp(110px,12vw,280px)] xl:block ${className}`}
    >
      {TRUNKS.map((trunk) => (
        <path key={trunk.d} d={trunk.d} opacity={trunk.opacity} />
      ))}
      <path d={BRANCHES} fill="none" stroke="var(--accent)" strokeWidth={5} strokeLinecap="round" opacity={0.6} />
      <g opacity={0.55}>
        {LEAVES.map((leaf) => (
          <ellipse
            key={`${leaf.x}-${leaf.y}`}
            cx={leaf.x}
            cy={leaf.y}
            rx={13}
            ry={6}
            transform={`rotate(${leaf.angle} ${leaf.x} ${leaf.y})`}
          />
        ))}
      </g>
    </svg>
  );
}

/** Both framing columns. */
export function SideTrunks() {
  return (
    <>
      <TrunkColumn className="left-0" />
      <TrunkColumn className="right-0 -scale-x-100" />
    </>
  );
}
