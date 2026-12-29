"use client";

import clsx from "clsx";
import { FIELD_GROUNDS, mapsSearchUrl, projectPlace, TOWNS, type FieldGround } from "./places";
import { HIGHWAYS, MAP_HEIGHT, MAP_WIDTH, RESERVOIRS, RIVERS, TRAIL } from "./mapPaths";

/** Water, roads and the trail, drawn under the labels and pins. */
function Terrain() {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={HIGHWAYS} stroke="var(--muted)" strokeWidth={1.5} opacity={0.3} />
      <path d={RIVERS} stroke="var(--accent)" strokeWidth={3} />
      <path d={RESERVOIRS} fill="var(--accent)" />
      <path d={TRAIL} stroke="var(--accent-warm)" strokeWidth={3} strokeDasharray="2 7" />
    </g>
  );
}

function TownLabels() {
  return (
    // The outline behind each letter keeps names legible where they cross water.
    <g className="fill-muted stroke-surface stroke-[6px] text-[17px] uppercase tracking-widest [paint-order:stroke]">
      {TOWNS.map((town) => {
        const { x, y } = projectPlace(town);
        return (
          <text key={town.name} x={x} y={y} textAnchor="middle">
            {town.name}
          </text>
        );
      })}
    </g>
  );
}

type PinProps = { ground: FieldGround; number: number; active: boolean; onHover: (name: string | null) => void };

/** A numbered marker matching its row in the list beside the map. */
function Pin({ ground, number, active, onHover }: PinProps) {
  const { x, y } = projectPlace(ground);
  return (
    <a
      href={mapsSearchUrl(ground.query)}
      target="_blank"
      rel="noopener noreferrer"
      // The list already offers these links to keyboards and screen readers.
      tabIndex={-1}
      onMouseEnter={() => onHover(ground.name)}
      onMouseLeave={() => onHover(null)}
    >
      <title>{ground.name}</title>
      <circle
        cx={x}
        cy={y}
        r={active ? 24 : 18}
        className={clsx("stroke-background transition-all", active ? "fill-foreground" : "fill-accent-warm")}
        strokeWidth={3}
      />
      <text x={x} y={y} dy="0.35em" textAnchor="middle" className="fill-background text-[20px] font-semibold">
        {number}
      </text>
    </a>
  );
}

type MapProps = { active: string | null; onHover: (name: string | null) => void };

/** Hand-styled map of the parks north of Columbus. */
export function FieldGroundsMap({ active, onHover }: MapProps) {
  return (
    <figure>
      <svg
        viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
        className="w-full rounded-sm border border-border bg-surface"
        role="img"
        aria-label="Map of the field grounds north of Columbus, Ohio"
      >
        <Terrain />
        <TownLabels />
        {FIELD_GROUNDS.map((ground, index) => (
          <Pin
            key={ground.name}
            ground={ground}
            number={index + 1}
            active={active === ground.name}
            onHover={onHover}
          />
        ))}
      </svg>
      <figcaption className="mt-2 text-right text-xs text-muted">
        Map data ©{" "}
        <a
          href="https://www.openstreetmap.org/copyright"
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-2"
        >
          OpenStreetMap contributors
        </a>
      </figcaption>
    </figure>
  );
}
