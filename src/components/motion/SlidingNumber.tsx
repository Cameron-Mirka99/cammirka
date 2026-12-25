"use client";

import { AnimatePresence, motion } from "framer-motion";

type SlidingNumberProps = {
  value: number;
  className?: string;
};

/**
 * Number that slides vertically when it changes (motion-primitives
 * "SlidingNumber" style): the old value exits upward and the new one
 * enters from below, whether the value rose or fell. Whole-number rather
 * than per-digit, which is plenty for a photo counter.
 */
export function SlidingNumber({ value, className = "" }: SlidingNumberProps) {
  return (
    <span
      className={`relative inline-flex overflow-hidden align-bottom tabular-nums ${className}`}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          initial={{ y: "100%", opacity: 0 }}
          animate={{ y: "0%", opacity: 1 }}
          exit={{ y: "-100%", opacity: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
