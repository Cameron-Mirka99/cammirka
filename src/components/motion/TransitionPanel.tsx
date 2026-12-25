"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";

type TransitionPanelProps = {
  /** Changing this key swaps the panel content with a slide. */
  panelKey: string;
  /** 1 slides new content in from the right, -1 from the left. */
  direction: 1 | -1;
  children: ReactNode;
  className?: string;
};

/**
 * Swaps content with a horizontal slide + fade and animates the container
 * height to fit the new content (motion-primitives "TransitionPanel" style).
 * Old content leaves first (mode="wait"), then the new content enters, and
 * the height eases between the two measured sizes.
 *
 * State owned by the parent (e.g. form inputs) survives the swap, because
 * only this subtree remounts. Overflow is clipped during the slide, so a
 * small padding/negative-margin pair keeps focus rings from being cut off.
 * Under reduced motion the slide is dropped by MotionConfig; the fade stays.
 */
export function TransitionPanel({
  panelKey,
  direction,
  children,
  className = "",
}: TransitionPanelProps) {
  const contentRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number | "auto">("auto");

  // Track the inner content's height so the outer box can animate to it.
  useEffect(() => {
    const el = contentRef.current;
    if (!el) return;
    // Ignore 0: with mode="wait" the content is briefly empty between the
    // old panel leaving and the new one mounting, which would collapse the box.
    const observer = new ResizeObserver(() => {
      if (el.offsetHeight > 0) setHeight(el.offsetHeight);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <motion.div
      className={`-mx-1 overflow-hidden px-1 ${className}`}
      animate={{ height }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
    >
      <div ref={contentRef}>
        <AnimatePresence mode="wait" initial={false} custom={direction}>
          <motion.div
            key={panelKey}
            custom={direction}
            variants={{
              enter: (d: number) => ({ opacity: 0, x: 28 * d }),
              center: { opacity: 1, x: 0 },
              exit: (d: number) => ({ opacity: 0, x: -28 * d }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
