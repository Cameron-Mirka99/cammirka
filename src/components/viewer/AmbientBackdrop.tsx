"use client";

import { AnimatePresence, motion } from "framer-motion";

/**
 * Soft glow in the photo's own colors behind the image: a heavily blurred
 * copy of the thumbnail, crossfading as the photo changes. Uses CSS only, so
 * it needs no canvas color sampling (and no CORS on the image host).
 */
export function AmbientBackdrop({ src }: { src: string }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <AnimatePresence initial={false}>
        <motion.div
          key={src}
          className="absolute -inset-24 bg-cover bg-center blur-3xl saturate-150"
          style={{ backgroundImage: `url("${src}")` }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.4 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
        />
      </AnimatePresence>
      <div className="absolute inset-0 bg-black/40" />
    </div>
  );
}
