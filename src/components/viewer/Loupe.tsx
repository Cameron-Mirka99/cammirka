import { containRect } from "@/components/gallery/lightboxMorphGeometry";

export type LoupePoint = { x: number; y: number };

type LoupeProps = {
  src: string;
  /** Cursor position relative to the stage. */
  point: LoupePoint;
  stage: { width: number; height: number };
  natural: { width: number; height: number };
};

const SIZE = 260;
/** Floor so small originals still magnify visibly. */
const MIN_MAGNIFICATION = 2;

/**
 * Circular magnifier showing the image at 1:1 device pixels (or at least 2x)
 * centered on the cursor. Renders nothing when the cursor is off the image.
 */
export function Loupe({ src, point, stage, natural }: LoupeProps) {
  if (!natural.width || !natural.height) return null;
  const shown = containRect({ left: 0, top: 0, ...stage }, natural.width / natural.height);
  const u = (point.x - shown.left) / shown.width;
  const v = (point.y - shown.top) / shown.height;
  if (u < 0 || u > 1 || v < 0 || v > 1) return null;

  const oneToOne = natural.width / (window.devicePixelRatio || 1);
  const width = Math.max(oneToOne, shown.width * MIN_MAGNIFICATION);
  const height = width * (natural.height / natural.width);

  return (
    <div
      aria-hidden
      className="pointer-events-none absolute z-20 rounded-full border border-white/60 bg-black shadow-2xl"
      style={{
        width: SIZE,
        height: SIZE,
        left: point.x - SIZE / 2,
        top: point.y - SIZE / 2,
        backgroundImage: `url("${src}")`,
        backgroundRepeat: "no-repeat",
        backgroundSize: `${width}px ${height}px`,
        backgroundPosition: `${SIZE / 2 - u * width}px ${SIZE / 2 - v * height}px`,
      }}
    />
  );
}
