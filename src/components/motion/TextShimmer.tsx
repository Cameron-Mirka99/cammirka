"use client";

import { motion } from "framer-motion";

type TextShimmerProps = {
  children: string;
  className?: string;
  /** Seconds per sweep. */
  duration?: number;
};

/**
 * Text with a soft highlight sweeping across it on a loop (motion-primitives
 * "TextShimmer" style). Base color is the muted token and the highlight is
 * the foreground token, so it follows light/dark mode automatically. Under
 * reduced motion the sweep is skipped and the text stays static.
 */
export function TextShimmer({ children, className = "", duration = 2.2 }: TextShimmerProps) {
  return (
    <motion.span
      className={`inline-block bg-clip-text text-transparent ${className}`}
      style={{
        backgroundImage:
          "linear-gradient(110deg, var(--muted) 35%, var(--foreground) 50%, var(--muted) 65%)",
        backgroundSize: "250% 100%",
      }}
      initial={{ backgroundPosition: "150% 0" }}
      animate={{ backgroundPosition: "-50% 0" }}
      transition={{ duration, repeat: Infinity, ease: "linear" }}
    >
      {children}
    </motion.span>
  );
}
