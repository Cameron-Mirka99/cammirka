"use client";

import type { ReactNode } from "react";
import { motion, useTransform, type MotionValue } from "framer-motion";
import { DEER, HERON, OSPREY, OWL } from "./animalShapes";
import { DAY_TIMES, presenceAt } from "./skyTimeline";

type AnimalProps = {
  progress: MotionValue<number>;
  /** Time of day this animal is out. */
  time: number;
  /** Size and screen position; placed individually so phones never crop one. */
  className: string;
  children: ReactNode;
};

/** An animal that fades in around its own time of day. */
function Animal({ progress, time, className, children }: AnimalProps) {
  const opacity = useTransform(progress, (p) => presenceAt(p, time));
  return (
    <motion.div className={`absolute ${className}`} style={{ opacity }}>
      {children}
    </motion.div>
  );
}

/** Heron at dawn, osprey by day, deer at dusk, owl at night. */
export function Wildlife({ progress, still }: { progress: MotionValue<number>; still: boolean }) {
  // The osprey climbs the right-hand margin while it is out, where content
  // does not cover it on wide screens.
  const ospreyTop = useTransform(progress, (p) => `${still ? 18 : 34 - p * 36}%`);

  // Fainter on phones, where the animals sit behind text.
  return (
    <div className="absolute inset-0 text-foreground max-sm:opacity-60">
      <Animal progress={progress} time={DAY_TIMES.dawn} className="bottom-[9%] right-[4%] w-28 -scale-x-100 sm:w-48 xl:right-[0.5%] xl:w-[10vw]">
        {HERON}
      </Animal>
      <motion.div className="absolute right-[5%] w-20 sm:w-28 xl:right-[1%] xl:w-[7vw]" style={{ top: ospreyTop }}>
        <Animal progress={progress} time={DAY_TIMES.day} className="inset-x-0 top-0">
          {OSPREY}
        </Animal>
      </motion.div>
      <Animal progress={progress} time={DAY_TIMES.dusk} className="bottom-0 left-[3%] w-24 sm:w-40 xl:left-[0.5%] xl:w-[8vw]">
        {DEER}
      </Animal>
      <Animal progress={progress} time={DAY_TIMES.night} className="right-[3%] top-[38%] w-20 sm:w-32 xl:right-[1%] xl:w-[7vw]">
        {OWL}
      </Animal>
    </div>
  );
}
