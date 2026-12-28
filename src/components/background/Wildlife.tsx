"use client";

import type { ReactNode } from "react";
import { motion, useTransform, type MotionValue } from "framer-motion";
import { DEER, HAWK, HERON, OWL } from "./animalShapes";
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

/** Heron at dawn, hawk by day, deer at dusk, owl at night. */
export function Wildlife({ progress, still }: { progress: MotionValue<number>; still: boolean }) {
  // The hawk drifts across the upper sky while it is out.
  const hawkLeft = useTransform(progress, (p) => `${still ? 14 : 4 + p * 30}%`);

  return (
    <div className="absolute inset-0 text-foreground">
      <Animal progress={progress} time={DAY_TIMES.dawn} className="bottom-[9%] right-[6%] w-20 -scale-x-100 sm:w-32 xl:right-[1%] xl:w-[7vw]">
        {HERON}
      </Animal>
      <motion.div className="absolute top-[16%] w-20 sm:w-28" style={{ left: hawkLeft }}>
        <Animal progress={progress} time={DAY_TIMES.day} className="inset-x-0 top-0">
          {HAWK}
        </Animal>
      </motion.div>
      <Animal progress={progress} time={DAY_TIMES.dusk} className="bottom-[11%] left-[5%] w-24 sm:w-40 xl:left-[1%] xl:w-[7.5vw]">
        {DEER}
      </Animal>
      <Animal progress={progress} time={DAY_TIMES.night} className="right-[3%] top-[38%] w-20 sm:w-32 xl:right-[1%] xl:w-[7vw]">
        {OWL}
      </Animal>
    </div>
  );
}
