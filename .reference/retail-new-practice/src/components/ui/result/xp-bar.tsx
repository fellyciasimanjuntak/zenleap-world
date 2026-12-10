"use client";

import { useEffect, useRef, useState } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
} from "motion/react";
import { useAnimateXPBar } from "@/hooks/result/use-animate-xp-bar";
import { playProgressTick } from "@/lib/progress-sfx";
import { cn } from "@/lib/utils";

const TICK_POSITIONS = ["20%", "40%", "60%", "80%"];

/**
 * Red to green, one distinct stop per tenth, so every ten points reads as
 * progress rather than sitting on one yellow until the pass mark. The low end
 * uses semantic red rather than the much darker brand maroon, so low-score
 * labels and nodes remain legible in dark mode.
 */
const MASTERY_STOPS = [
  "var(--mastery-low)",
  "#ea580c",
  "#f97316",
  "#f59e0b",
  "#fcb319",
  "#eab308",
  "#84cc16",
  "#22c55e",
  "#16a34a",
  "#15803d",
] as const;

export function masteryColorAt(progress: number) {
  const xp = Math.round(Math.max(0, Math.min(progress, 100)));
  if (xp <= 0) return MASTERY_STOPS[0];
  return MASTERY_STOPS[Math.min(MASTERY_STOPS.length, Math.ceil(xp / 10)) - 1];
}

/**
 * The colour a block carries by its place on the track rather than by the
 * score: the first is always the red end and the last the deep green, so a
 * part-filled bar reads as a climb instead of one flat colour at the front.
 */
export function masterySegmentColor(index: number, count: number) {
  const last = MASTERY_STOPS.length - 1;
  if (count <= 1) return MASTERY_STOPS[last];
  const stop = Math.round((Math.min(index, count - 1) * last) / (count - 1));
  return MASTERY_STOPS[stop];
}

/** Result-style XP track: separate blocks, not one continuous fill. */
export function CompactXPBar({
  progress,
  from,
  fill = "solid",
  size = "sm",
  segments = 5,
  animateFromZero = false,
  start = true,
  shiny = false,
  duration = 2,
  /** Delay before the fill starts — Calvin uses ~420ms on the result screen. */
  delayMs = 0,
  playSfx = true,
  className,
}: {
  progress: number;
  /** Start of the fill. Defaults to 0 when `animateFromZero`, else `progress`. */
  from?: number;
  fill?: "solid" | "mastery";
  size?: "sm" | "md";
  /** How many parts the track is cut into. */
  segments?: number;
  /** Fill from `from` (or 0) to `progress` on mount. */
  animateFromZero?: boolean;
  /**
   * Hold the track at `from` until this turns true.
   *
   * The result panel inside the mobile feed is built the moment the last soal
   * is graded, which is several screens before the learner scrolls to it. Left
   * to mount, the bar filled — and ticked — to an empty room, and the learner
   * arrived at a track that had already finished.
   */
  start?: boolean;
  /** Periodically sweep a soft highlight across filled parts. */
  shiny?: boolean;
  duration?: number;
  delayMs?: number;
  /** Web Audio progress ticks while the bar fills (`docs/progress-sfx.md`). */
  playSfx?: boolean;
  className?: string;
}) {
  const reducedMotion = useReducedMotion();
  const shouldAnimate = animateFromZero && !reducedMotion;
  const xp = Math.round(Math.max(0, Math.min(progress, 100)));
  const startXp = Math.round(
    Math.max(0, Math.min(from ?? (shouldAnimate ? 0 : xp), 100)),
  );
  const count = Math.max(segments, 1);
  const segmentSize = 100 / count;
  const shownProgress = useMotionValue(shouldAnimate ? startXp : xp);
  const [shown, setShown] = useState(shouldAnimate ? startXp : xp);
  const lastTickAtRef = useRef(0);
  const lastBoxRef = useRef(Math.floor(startXp / 10));
  const sfxEnabled = playSfx && !reducedMotion && shouldAnimate && xp > startXp;

  useMotionValueEvent(shownProgress, "change", (next) => {
    setShown(next);
    if (!sfxEnabled) return;
    const now = performance.now();
    const box = Math.floor(next / 10);
    if (box > lastBoxRef.current) {
      playProgressTick(next, true);
      lastBoxRef.current = box;
      lastTickAtRef.current = now;
    } else if (now - lastTickAtRef.current > 70) {
      playProgressTick(next, false);
      lastTickAtRef.current = now;
    }
  });

  useEffect(() => {
    if (reducedMotion) {
      shownProgress.set(xp);
      setShown(xp);
      return;
    }

    lastBoxRef.current = Math.floor(startXp / 10);
    /*
     * `now`, not 0: the reset below writes the motion value, and a write is a
     * change like any other. Against a zero mark the 70ms gate is always open,
     * so parking the bar at its start — on mount, and again when `start`
     * flips — sounded a tick of its own before the fill had moved at all.
     */
    lastTickAtRef.current = performance.now();
    shownProgress.set(shouldAnimate ? startXp : xp);
    setShown(shouldAnimate ? startXp : xp);

    if (!shouldAnimate || !start) return;

    let controls: ReturnType<typeof animate> | undefined;
    const timeoutId = window.setTimeout(() => {
      controls = animate(shownProgress, xp, {
        duration,
        ease: (t) => 1 - (1 - t) ** 3,
      });
    }, delayMs);

    return () => {
      window.clearTimeout(timeoutId);
      controls?.stop();
    };
  }, [
    xp,
    startXp,
    reducedMotion,
    shouldAnimate,
    start,
    duration,
    delayMs,
    shownProgress,
  ]);

  return (
    <div
      className={cn(
        "flex w-full -skew-x-10 gap-[3px]",
        size === "sm" ? "h-3" : "h-5",
        className,
      )}
    >
      {Array.from({ length: count }, (_, index) => {
        const amount = Math.max(
          0,
          Math.min(1, (shown - index * segmentSize) / segmentSize),
        );
        const color = masterySegmentColor(index, count);

        return (
          <div
            key={index}
            className="relative min-w-0 flex-1 overflow-hidden rounded-full border border-primary/10 bg-primary/10 dark:border-brand/20 dark:bg-brand/15"
          >
            {amount > 0 ? (
              <div
                className={cn(
                  "relative h-full overflow-hidden rounded-full",
                  fill === "solid" && "bg-brand",
                )}
                style={{
                  width: `${amount * 100}%`,
                  background:
                    fill === "mastery"
                      ? `linear-gradient(90deg, color-mix(in srgb, ${color} 80%, transparent), ${color})`
                      : undefined,
                }}
              >
                <div
                  aria-hidden="true"
                  className={cn(
                    "absolute inset-x-0 top-1/4 rounded-full bg-white/25",
                    size === "sm" ? "h-px" : "h-0.5",
                  )}
                />
                {shiny && !reducedMotion ? (
                  <motion.div
                    aria-hidden="true"
                    className="absolute inset-y-0 w-1/2 bg-linear-to-r from-transparent via-white/70 to-transparent blur-[1px]"
                    initial={{ x: "-120%" }}
                    animate={{ x: "260%" }}
                    transition={{
                      duration: 1.35,
                      ease: "easeInOut",
                      repeat: Infinity,
                      repeatDelay: 2.65,
                    }}
                  />
                ) : null}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

export function XPBar({
  current_level,
  previous_level,
  delta_level,
}: {
  current_level: number;
  previous_level: number;
  delta_level: number;
}) {
  const {
    bar_controls,
    xp_gained_controls,
    bar_scale_controls,
    bar_width_percent,
    current_display_xp_value,
    current_bar_color_value,
  } = useAnimateXPBar({
    current_level_prop: current_level,
    previous_level_prop: previous_level,
    delta_level_prop: delta_level,
  });

  return (
    <div className="flex w-full flex-col gap-2">
      <div className="relative h-6 text-center">
        <motion.span
          className="absolute inset-x-0 text-lg font-semibold"
          initial={{ opacity: 0, y: 10 }}
          animate={xp_gained_controls}
        >
          {delta_level >= 0 ? "+" : ""}
          {delta_level.toFixed(0)} XP
        </motion.span>
      </div>

      <div className="flex items-center gap-3">
        <span
          className="w-28 shrink-0 text-left text-sm font-bold"
          style={{ transform: `skewX(${-10}deg)` }}
        >
          Progress Level:
        </span>

        <div
          className="relative grow"
          style={{ transform: `skewX(${-10}deg)` }}
        >
          <div
            className="absolute -top-5 right-2 z-20 text-xs font-medium"
            style={{ transform: `skewX(${10}deg)` }}
          >
            {`${current_display_xp_value} / 100`}
          </div>

          <div className="relative h-5 w-full overflow-hidden rounded-md border border-primary-foreground bg-slate-700 dark:bg-background">
            {TICK_POSITIONS.map((pos) => (
              <div
                key={pos}
                className="absolute top-0 bottom-0 w-0.5 bg-slate-500/50 dark:bg-secondary"
                style={{ left: pos }}
              />
            ))}
            <motion.div
              className="relative z-10 h-full origin-center rounded-md"
              animate={bar_scale_controls}
            >
              <motion.div
                className="relative z-10 h-full rounded-sm"
                style={{
                  backgroundColor: current_bar_color_value,
                  width: bar_width_percent,
                }}
                initial={{ width: `${(previous_level % 1) * 100}%` }}
                animate={bar_controls}
              >
                <div className="absolute top-1/4 h-[3px] w-full rounded-full bg-white opacity-20 transition-all" />
              </motion.div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
