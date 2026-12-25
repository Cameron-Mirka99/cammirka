/**
 * Blur that ramps from none to strong along one edge (motion-primitives
 * "ProgressiveBlur" style), built from stacked backdrop-blur layers, each
 * masked to a slightly narrower band. Purely decorative and pointer-inert.
 */
const LAYERS = [
  { blur: 1, from: 0, to: 40 },
  { blur: 3, from: 20, to: 65 },
  { blur: 6, from: 45, to: 90 },
  { blur: 10, from: 70, to: 100 },
];

export function ProgressiveBlur({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute inset-x-0 bottom-0 ${className}`}
    >
      {LAYERS.map(({ blur, from, to }) => {
        // Mask is a vertical gradient: transparent above `from`%, opaque by `to`%.
        const mask = `linear-gradient(to bottom, transparent ${from}%, black ${to}%)`;
        return (
          <div
            key={blur}
            className="absolute inset-0"
            style={{
              backdropFilter: `blur(${blur}px)`,
              WebkitBackdropFilter: `blur(${blur}px)`,
              maskImage: mask,
              WebkitMaskImage: mask,
            }}
          />
        );
      })}
    </div>
  );
}
