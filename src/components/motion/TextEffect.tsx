"use client";

import { motion } from "framer-motion";

type TextEffectProps = {
  text: string;
  /** Wrapper tag. Defaults to a span so it can sit inside any heading/paragraph. */
  as?: "span" | "h1" | "h2" | "p";
  className?: string;
  /** Seconds before the first word starts. */
  delay?: number;
  /** Seconds between each word. */
  stagger?: number;
  /** "mount" plays immediately; "inView" waits until scrolled into view (once). */
  trigger?: "mount" | "inView";
};

const MotionTags = {
  span: motion.span,
  h1: motion.h1,
  h2: motion.h2,
  p: motion.p,
} as const;

/**
 * Word-by-word blur + slide-up entrance (motion-primitives "TextEffect"
 * style). Words keep a normal inline flow so wrapping is unchanged. The
 * whole string is exposed to screen readers via aria-label and the animated
 * pieces are aria-hidden, so assistive tech never reads fragments.
 *
 * Reduced-motion is handled globally by <MotionConfig reducedMotion="user">
 * in providers.tsx, which drops the y-transform; blur and opacity still run
 * briefly, which is gentle enough.
 */
export function TextEffect({
  text,
  as = "span",
  className,
  delay = 0,
  stagger = 0.06,
  trigger = "mount",
}: TextEffectProps) {
  const Wrapper = MotionTags[as];
  const words = text.split(" ");

  return (
    <Wrapper
      className={className}
      aria-label={text}
      initial="hidden"
      animate={trigger === "mount" ? "visible" : undefined}
      whileInView={trigger === "inView" ? "visible" : undefined}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ delayChildren: delay, staggerChildren: stagger }}
    >
      {words.map((word, i) => (
        <motion.span
          key={`${word}-${i}`}
          aria-hidden
          className="inline-block"
          variants={{
            hidden: { opacity: 0, y: 14, filter: "blur(8px)" },
            visible: { opacity: 1, y: 0, filter: "blur(0px)" },
          }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          {word}
          {i < words.length - 1 ? "\u00A0" : ""}
        </motion.span>
      ))}
    </Wrapper>
  );
}
