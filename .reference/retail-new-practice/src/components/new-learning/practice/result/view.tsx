"use client";

import { useEffect } from "react";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BrandWordmark } from "@/components/common/brand-wordmark";
import { SessionUserAvatar } from "@/components/new-learning/practice/session/user-avatar";
import { AnimatedPracticeResultGraphic } from "@/components/new-learning/practice/result/level-graphic";
import CountUp from "@/components/ui/nunber-up";
import { CompactXPBar } from "@/components/ui/result/xp-bar";
import { ResultStatCards } from "@/components/new-learning/practice/result/stat-cards";
import { LESSON_PASS_SCORE } from "@/components/new-learning/course/content/style";
import { playLevelTring } from "@/lib/progress-sfx";
import { cn } from "@/lib/utils";
import type { SubmitSessionDataV2 } from "@/types/practice-v2";

/** Matches Calvin result timing roughly (`docs/progress-sfx.md`). */
const RESULT_ANIMATION_DURATION = 1.2;
const RESULT_ANIMATION_DELAY_MS = 420;

interface PracticeV2SessionResultProps {
  result: SubmitSessionDataV2;
  onBack: () => void;
  onContinue: () => void;
  continueLabel?: string;
  /** Held while the next session is still being drawn. */
  continueDisabled?: boolean;
  /**
   * The wordmark and avatar above the column.
   *
   * Off inside the mobile feed, which carries one header for the whole run: the
   * result is a panel there, not a page, and page chrome under a header that
   * already says the same thing is just the brand twice.
   */
  showsChrome?: boolean;
  title?: string;
  position?: string[];
  /**
   * Say whether this session cleared the pass mark.
   *
   * Only the sequential walk has one — see `isSequentialWalk`. On a Fast Track
   * or lesson-practice draw the level progress is just a number, and calling
   * 85 a pass there would invent a bar the syllabus never held them to.
   */
  showsVerdict?: boolean;
  /**
   * The learner is looking at this result.
   *
   * Inside the mobile feed the result panel is built as soon as the last soal
   * is graded — several screens above where the learner still is. Everything
   * that moves or sounds waits for this rather than for mount, so the run-up
   * of the track, the counters and the level tring happen on arrival instead
   * of playing out to an empty screen. The standalone route is the result, so
   * there mount and arrival are the same thing and it stays true.
   */
  started?: boolean;
  /** Opens `/practice/[id]/explanation`. */
  onReview: () => void;
}

export function PracticeV2SessionResult({
  result,
  onBack,
  onContinue,
  continueLabel = "Continue",
  continueDisabled = false,
  showsChrome = true,
  title = "Practice completed!",
  position,
  showsVerdict = false,
  started = true,
  onReview,
}: PracticeV2SessionResultProps) {
  const xp = Math.round(result["delta-progress"] ?? 0);
  // One decimal when it matters (99.5); whole numbers stay whole (100, not 100.0).
  const accuracy = Math.round((result["session-accuracy"] ?? 0) * 10) / 10;
  const level = result.level ?? 0;
  const oldLevel = result["old-level"] ?? level;
  const progress = Math.round(Math.max(0, Math.min(result.progress ?? 0, 100)));
  const oldProgress = Math.round(
    Math.max(0, Math.min(result["old-progress"] ?? 0, 100)),
  );
  const barFrom = level > oldLevel ? 0 : oldProgress;
  const leveledUp = level > oldLevel;
  const passed = accuracy >= LESSON_PASS_SCORE;

  useEffect(() => {
    if (!started || !leveledUp) return;
    const timeoutId = window.setTimeout(
      () => playLevelTring(),
      RESULT_ANIMATION_DELAY_MS + RESULT_ANIMATION_DURATION * 1000,
    );
    return () => window.clearTimeout(timeoutId);
  }, [started, leveledUp]);

  return (
    <div
      className={cn(
        /*
         * `grow shrink-0`, not `flex-1`: the column starts from its own
         * content, fills whatever is left when there is room, and keeps its
         * full height when there is not — so a result taller than the screen
         * is scrolled rather than squeezed out of its bottom padding.
         *
         * No `practice-page` of its own: the route's layout already paints
         * that wash across the whole page, and a second copy here was drawn
         * again inside the frame's `max-w-3xl` column — a darker panel with
         * visible edges standing in the middle of the page's own gradient.
         */
        "flex shrink-0 grow flex-col overflow-x-hidden px-6 pt-5 pb-10 sm:px-8",
        /*
         * Only the standalone screen asks for a height of its own. In the feed
         * the panel is the height, and a percentage `min-height` against it
         * resolved to zero anyway — it left the column at its content height
         * with a dead strip under it.
         */
        showsChrome && "min-h-svh",
      )}
    >
      {/*
       * In the flow, not absolutely placed. Absolute chrome only clears the
       * content while there is room to spare above it, and on a short phone
       * there is none — the wordmark landed on top of the title. A row the
       * column is laid out after cannot be reached by it at any height.
       */}
      {showsChrome ? (
        <div className="flex w-full shrink-0 items-center justify-between">
          <BrandWordmark className="h-8" priority />
          <SessionUserAvatar className="size-9" />
        </div>
      ) : null}
      {/*
       * `pt-8` is the gap to the header, held whether the column is centred in
       * the leftover space or taller than it — and dropped with the header,
       * since without one it is just the column sitting low in its panel.
       */}
      <div
        className={cn(
          "mx-auto flex w-full max-w-sm flex-1 flex-col items-center justify-center gap-6 sm:gap-8",
          showsChrome && "pt-8",
        )}
      >
        <div className="flex flex-col items-center gap-1.5 text-center">
          <h1 className="text-xl font-bold text-balance sm:text-2xl">
            {title}
          </h1>
          {position?.length ? (
            <p className="text-base text-muted-foreground sm:text-lg">
              {position.join(" • ").replace(/\s+total\b/gi, "")}
            </p>
          ) : null}
          {/*
            The verdict sits with the title. It reads the session accuracy
            (min. 85), not the level-progress bar.
          */}
          {showsVerdict ? <PassVerdict passed={passed} /> : null}
        </div>

        <AnimatedPracticeResultGraphic level={level} started={started} />

        <div className="flex w-full flex-col gap-2">
          <div className="flex items-baseline justify-between text-sm">
            <span className="font-medium">Progress in level</span>
            <span className="tabular-nums text-muted-foreground">
              <CountUp
                from={barFrom}
                to={progress}
                startWhen={started}
                delay={RESULT_ANIMATION_DELAY_MS / 1000}
                duration={RESULT_ANIMATION_DURATION}
              />{" "}
              / 100
            </span>
          </div>
          <CompactXPBar
            progress={progress}
            from={barFrom}
            fill="mastery"
            size="sm"
            segments={10}
            animateFromZero
            start={started}
            delayMs={RESULT_ANIMATION_DELAY_MS}
            duration={RESULT_ANIMATION_DURATION}
          />
        </div>

        {started && leveledUp ? (
          <span className="sr-only" aria-live="polite">
            Level up to {level}
          </span>
        ) : null}

        <ResultStatCards xp={xp} accuracy={accuracy} started={started} />

        <div className="flex w-full flex-col gap-4">
          <div className="grid w-full grid-cols-2 gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={onBack}
              className="h-12 rounded-full text-base font-bold"
            >
              Kembali
            </Button>
            <Button
              onClick={onContinue}
              disabled={continueDisabled}
              className="h-12 rounded-full text-base font-bold"
            >
              {continueLabel}
            </Button>
          </div>
          <Button
            type="button"
            variant="ghost"
            onClick={onReview}
            className="h-11 w-full rounded-full text-base font-semibold text-foreground underline underline-offset-4 hover:bg-transparent hover:text-foreground"
          >
            Cek Pembahasan
          </Button>
        </div>
      </div>
    </div>
  );
}

/**
 * Lulus / belum lulus for one sequential session.
 *
 * The failing half names the level-progress bar instead of staying silent:
 * without it a 60 looks like any other fill, and the learner has no way to
 * know what the syllabus is waiting for before it calls the lesson passed.
 */
function PassVerdict({ passed }: { passed: boolean }) {
  return (
    <span
      className={cn(
        "mt-1 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-bold",
        // The syllabus's own done-green, so a passed session and a passed
        // lesson token are the same colour.
        passed
          ? "border-emerald-500/30 bg-emerald-100 text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-400/10 dark:text-emerald-300"
          : "border-border bg-muted/60 text-muted-foreground",
      )}
    >
      {passed ? (
        <>
          <Check aria-hidden className="size-4 shrink-0" strokeWidth={3} />
          Lulus
        </>
      ) : (
        "Belum lulus"
      )}
    </span>
  );
}
