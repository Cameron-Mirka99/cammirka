"use client";

import { motion, useScroll, useSpring } from "framer-motion";

/**
 * Thin accent line that fills left-to-right with page scroll
 * (motion-primitives "ScrollProgress" style). Absolutely positioned, so
 * place it inside a `relative`/`fixed` parent such as the header.
 */
export function ScrollProgress({ className = "" }: { className?: string }) {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 28, mass: 0.4 });

  return (
    <motion.div
      aria-hidden
      className={`absolute inset-x-0 bottom-0 h-0.5 origin-left bg-accent ${className}`}
      style={{ scaleX }}
    />
  );
}
