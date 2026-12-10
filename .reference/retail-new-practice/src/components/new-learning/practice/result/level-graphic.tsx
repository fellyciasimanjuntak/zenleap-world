"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import CountUp from "@/components/ui/nunber-up";

const LEVEL_COUNT_DURATION = 1.2;

export function AnimatedPracticeResultGraphic({
  level,
  started = true,
}: {
  level: number;
  /** Hold the entrance and the counter until the result is on screen. */
  started?: boolean;
}) {
  const reducedMotion = useReducedMotion();

  return (
    <div className="relative w-full overflow-hidden">
      <div className="aspect-[1040/520] w-full" aria-hidden />
      <Image
        src="/images/result/l2.svg"
        alt=""
        width={1040}
        height={520}
        priority
        className="pointer-events-none absolute top-1/2 left-1/2 h-auto w-[175%] max-w-none -translate-x-1/2 -translate-y-1/2"
      />
      <motion.div
        className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-1"
        initial={reducedMotion ? false : { opacity: 0, y: 10 }}
        animate={started ? { opacity: 1, y: 0 } : undefined}
        transition={{
          duration: 0.35,
          delay: 0.05,
          ease: [0.22, 1, 0.36, 1],
        }}
      >
        <span className="text-base font-medium text-muted-foreground sm:text-lg">
          Level
        </span>
        <CountUp
          to={level}
          startWhen={started}
          duration={LEVEL_COUNT_DURATION}
          className="text-7xl font-bold tabular-nums leading-none sm:text-8xl"
        />
      </motion.div>
    </div>
  );
}
