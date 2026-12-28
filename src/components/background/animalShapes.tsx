/**
 * Placeholder silhouettes for the background wildlife, to be replaced by art
 * traced from real photographs. Each fills with the current text color and
 * supplies its own viewBox, so a shape can be swapped without moving anything.
 */

const stroke = (width: number) => ({
  fill: "none",
  stroke: "currentColor",
  strokeWidth: width,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
});

export const HERON = (
  <svg viewBox="-22 -36 56 70" fill="currentColor" className="w-full">
    <path d="M-18 2C-6-10 8-8 12 0C4 8-8 8-18 2Z" />
    <path d="M8-2C18-10 4-18 12-28" {...stroke(3)} />
    <path d="M10-31L16-31L30-26L14-26Z" />
    <path d="M-4 6L-6 30M3 6L5 18L2 30" {...stroke(1.6)} />
  </svg>
);

export const HAWK = (
  <svg viewBox="-34 -12 68 26" fill="currentColor" className="w-full">
    <path d="M0 0C-8-8-20-10-32-6C-22-4-18 0-12 2L-3 3L-5 12L0 9L5 12L3 3L12 2C18 0 22-4 32-6C20-10 8-8 0 0Z" />
  </svg>
);

export const DEER = (
  <svg viewBox="-24 -50 74 82" fill="currentColor" className="w-full">
    <path d="M-20-2C-14-12 4-10 12-8L18-24L17-29L25-27L34-22L33-19L25-19L21-2C18 6 12 9 8 9L-12 9C-20 8-23 4-20-2Z" />
    <path d="M-14 7L-17 30M-8 8L-6 30M9 8L8 30M15 5L18 30" {...stroke(2.4)} />
    <path d="M20-28C16-38 20-43 23-47M19-38L13-42M22-29C28-38 33-38 35-45M29-37L36-37" {...stroke(1.6)} />
  </svg>
);

export const OWL = (
  <svg viewBox="-34 -26 68 52" fill="currentColor" className="w-full">
    {/* Eyes are holes in the body, so the sky shows through them. */}
    <path
      fillRule="evenodd"
      d="M-11-14L-10-24L-4-18Q0-20 4-18L10-24L11-14C16 2 10 18 0 20C-10 18-16 2-11-14ZM-7.5-9a3 3 0 1 0 6 0a3 3 0 1 0-6 0ZM1.5-9a3 3 0 1 0 6 0a3 3 0 1 0-6 0Z"
    />
    <path d="M-32 24Q0 18 32 20" {...stroke(3)} />
  </svg>
);
