"use client";

import { useState } from "react";
import clsx from "clsx";
import { Reveal } from "@/components/motion/Reveal";
import { FIELD_GROUNDS, mapsSearchUrl } from "./places";
import { FieldGroundsMap } from "./FieldGroundsMap";

/** The About page's map and list of places, highlighted together on hover. */
export function FieldGrounds() {
  const [active, setActive] = useState<string | null>(null);

  return (
    <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
      <Reveal>
        <h2 className="font-serif text-xl italic">Field Grounds</h2>
      </Reveal>
      <div className="mt-6 grid items-center gap-8 lg:grid-cols-[minmax(0,26rem)_1fr] lg:gap-12">
        <Reveal>
          <FieldGroundsMap active={active} onHover={setActive} />
        </Reveal>
        <ol className="divide-y divide-border border-y border-border">
          {FIELD_GROUNDS.map((ground, index) => (
            <li key={ground.name}>
              <Reveal delay={index * 0.06} y={14}>
                <a
                  href={mapsSearchUrl(ground.query)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onMouseEnter={() => setActive(ground.name)}
                  onMouseLeave={() => setActive(null)}
                  onFocus={() => setActive(ground.name)}
                  onBlur={() => setActive(null)}
                  className={clsx(
                    "flex items-center gap-4 py-4 text-sm transition-colors hover:text-accent",
                    active === ground.name && "text-accent"
                  )}
                >
                  <span className="w-4 shrink-0 text-accent-warm">{index + 1}</span>
                  <span className="flex-1">{ground.name}</span>
                  <span className="shrink-0 text-xs uppercase tracking-wide text-muted">
                    View map ↗
                  </span>
                </a>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
