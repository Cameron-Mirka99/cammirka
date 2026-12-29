"use client";

/**
 * What gathers along the bottom of the screen as the day goes on: a snow bank
 * in winter, fallen leaves in autumn.
 */

import { motion, useTransform, type MotionValue } from "framer-motion";
import type { Season } from "./season";

/** Litter arrives in this many batches, each piled a little higher. */
const BANDS = 5;
const PIECES_PER_BAND = 48;

const LEAF_COLORS = ["var(--leaf-1)", "var(--leaf-2)", "var(--leaf-3)"];

/** One batch of fallen leaves, fading in once the depth reaches it. */
function LitterBand({ band, depth }: { band: number; depth: MotionValue<number> }) {
  const opacity = useTransform(depth, (value) => Math.min(1, Math.max(0, value * BANDS - band)));
  return (
    <motion.div className="absolute inset-0" style={{ opacity }}>
      {Array.from({ length: PIECES_PER_BAND }, (_, i) => (
        <span
          key={i}
          data-litter
          // Phones are narrow enough that a third of the pieces covers them.
          className={`absolute ${i % 3 ? "max-sm:hidden" : ""}`}
          style={{
            left: `${(i * 61.8 + band * 17) % 100}%`,
            bottom: ((i * 47) % 22) + band * 9,
            width: 14,
            height: 7,
            rotate: `${(i * 67) % 180}deg`,
            borderRadius: "0 100% 0 100%",
            background: LEAF_COLORS[i % LEAF_COLORS.length],
          }}
        />
      ))}
    </motion.div>
  );
}

/** A bank of snow that rises from the bottom edge. */
function SnowBank({ depth }: { depth: MotionValue<number> }) {
  return (
    <motion.svg
      data-snow-bank
      viewBox="0 0 1440 100"
      preserveAspectRatio="none"
      className="absolute inset-x-0 bottom-0 h-[72px] w-full"
      style={{ scaleY: depth, originY: 1 }}
    >
      {/* Faint enough that the pale animals still stand out against it. */}
      <path d="M0 40Q180 0 420 45T900 38T1440 25V100H0Z" fill="var(--snow)" opacity={0.5} />
    </motion.svg>
  );
}

/** Snow or fallen leaves; other seasons, and an unknown one, have neither. */
export function Ground({ season, depth }: { season: Season | null; depth: MotionValue<number> }) {
  if (season === "winter") return <SnowBank depth={depth} />;

  if (season !== "autumn") return null;

  return (
    <div className="absolute inset-x-0 bottom-0 h-20">
      {Array.from({ length: BANDS }, (_, band) => (
        <LitterBand key={band} band={band} depth={depth} />
      ))}
    </div>
  );
}
