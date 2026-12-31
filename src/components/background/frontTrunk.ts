/**
 * The front tree of the framing columns: its outline, and where the right-hand
 * one stands on screen for anything that wants to pick it up from there.
 */

const DRAWING_WIDTH = 200;
/** Where the trunk stops widening, in drawing units. */
const FOOT_Y = 900;
/** Far enough down to reach the bottom of any screen. */
const RUN_OUT_Y = 4000;
const TOP = { left: 18, right: 46 };
const FOOT = { left: 4, right: 58 };

export const FRONT_TRUNK_OPACITY = 0.7;
export const FRONT_TRUNK_PATH =
  `M${TOP.left} 0L${TOP.right} 0L${FOOT.right} ${FOOT_Y}L${FOOT.right} ${RUN_OUT_Y}` +
  `L${FOOT.left} ${RUN_OUT_Y}L${FOOT.left} ${FOOT_Y}Z`;

/** The visible part of the trunk, in screen pixels. */
export type TrunkOutline = {
  x: number;
  top: number;
  bottom: number;
  topHalfWidth: number;
  bottomHalfWidth: number;
  opacity: number;
};

/** The right-hand trunk on screen, or null where the screen is too narrow to show it. */
export function measureFrontTrunk(): TrunkOutline | null {
  const drawing = document.querySelector('[data-side-trunk="right"]');
  const box = drawing?.getBoundingClientRect();
  if (!drawing?.parentElement || !box?.width) return null;

  const scale = box.width / DRAWING_WIDTH;
  const bottom = window.innerHeight;
  const reach = Math.min(1, (bottom - box.top) / scale / FOOT_Y);
  const topWidth = TOP.right - TOP.left;
  const bottomWidth = topWidth + (FOOT.right - FOOT.left - topWidth) * reach;
  // The theme thins the whole backdrop, so the trunk is fainter than its own opacity.
  const strength = parseFloat(getComputedStyle(drawing.parentElement).opacity);

  return {
    // The right-hand drawing is mirrored, so its x runs from the right edge.
    x: box.right - ((TOP.left + TOP.right) / 2) * scale,
    top: box.top,
    bottom,
    topHalfWidth: (topWidth / 2) * scale,
    bottomHalfWidth: (bottomWidth / 2) * scale,
    opacity: FRONT_TRUNK_OPACITY * (Number.isNaN(strength) ? 1 : strength),
  };
}
