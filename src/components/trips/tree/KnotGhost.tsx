/** The picture that sits over a knot for an instant, then grows into the hero. */

import { ViewTransition } from "react";
import { heroTransitionName } from "../heroTransition";
import type { Ghost } from "./useKnotZoom";

export function KnotGhost({ ghost }: { ghost: Ghost }) {
  const { slug, src, style, left, top, size } = ghost;
  return (
    <ViewTransition name={heroTransitionName(slug)} share="knot-zoom" default="none">
      <div aria-hidden className="pointer-events-none fixed z-40 overflow-hidden rounded-full" style={{ left, top, width: size, height: size }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt="" style={style} className="h-full w-full object-cover" />
      </div>
    </ViewTransition>
  );
}
