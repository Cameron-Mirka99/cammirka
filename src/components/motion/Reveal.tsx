"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";

type RevealProps = {
  children: ReactNode;
  className?: string;
  /** Seconds to wait once in view; use index * ~0.07 for a stagger. */
  delay?: number;
  /** Pixels of upward travel. */
  y?: number;
};

/**
 * Fades + slides content up the first time it scrolls into view
 * (motion-primitives "InView" style). Runs once so scrolling back up
 * does not replay it.
 */
export function Reveal({ children, className, delay = 0, y = 24 }: RevealProps) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
