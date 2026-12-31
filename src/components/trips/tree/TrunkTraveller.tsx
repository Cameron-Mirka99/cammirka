/** The side tree on its way to the middle of the page to become the rings. */

"use client";

import { useLayoutEffect, useRef, type RefObject } from "react";
import { createPortal } from "react-dom";
import { animate } from "framer-motion";
import type { TrunkOutline } from "@/components/background/frontTrunk";
import { CENTER, VIEW_SIZE } from "./treeLayout";
import { trunkFrame } from "./trunkShape";

const TRAVEL_SECONDS = 1.4;

type TrunkTravellerProps = {
  trunk: TrunkOutline;
  /** The bark circle it lands on, in the drawing's units. */
  bark: { radius: number; width: number; seed: number };
  target: RefObject<SVGSVGElement | null>;
  onArrive: () => void;
};

/** The bark circle as it sits on screen right now (the page may still be settling). */
function discOnScreen(target: SVGSVGElement, bark: TrunkTravellerProps["bark"]) {
  const box = target.getBoundingClientRect();
  const scale = box.width / VIEW_SIZE;
  return { x: box.left + CENTER * scale, y: box.top + CENTER * scale, radius: bark.radius * scale, scale, seed: bark.seed };
}

export function TrunkTraveller({ trunk, bark, target, onArrive }: TrunkTravellerProps) {
  const path = useRef<SVGPathElement>(null);
  const { radius, width, seed } = bark;

  useLayoutEffect(() => {
    const draw = (progress: number) => {
      if (!path.current || !target.current) return;
      const disc = discOnScreen(target.current, { radius, width, seed });
      const frame = trunkFrame(progress, trunk, disc);
      path.current.setAttribute("d", frame.d);
      path.current.style.fill = frame.fill;
      path.current.style.opacity = String(frame.opacity);
      path.current.style.strokeWidth = String(width * disc.scale * frame.turn);
    };
    draw(0);
    const controls = animate(0, 1, { duration: TRAVEL_SECONDS, ease: "linear", onUpdate: draw, onComplete: onArrive });
    return () => controls.stop();
  }, [trunk, radius, width, seed, target, onArrive]);

  // On the body, so no transformed parent can shift its screen coordinates.
  return createPortal(
    <svg aria-hidden className="pointer-events-none fixed inset-0 z-40 h-full w-full">
      <path ref={path} data-trunk-traveller stroke="var(--accent-warm)" />
    </svg>,
    document.body
  );
}
