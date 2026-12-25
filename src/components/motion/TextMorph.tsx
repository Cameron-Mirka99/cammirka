"use client";

import { AnimatePresence, motion } from "framer-motion";

type TextMorphProps = {
  children: string;
  className?: string;
};

/**
 * Swaps a short label with a blur + slide crossfade when the text changes
 * (motion-primitives "TextMorph" style, simplified to a whole-label morph
 * rather than per-character). The width is held by the incoming label via
 * popLayout, so neighboring items do not jump mid-animation.
 */
export function TextMorph({ children, className = "" }: TextMorphProps) {
  return (
    <span className={`relative inline-flex ${className}`}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={children}
          initial={{ opacity: 0, y: 6, filter: "blur(4px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: -6, filter: "blur(4px)" }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
        >
          {children}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
