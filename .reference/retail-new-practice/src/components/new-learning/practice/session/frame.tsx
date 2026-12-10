"use client";

import { useState, type ReactNode } from "react";
import { RotateCcw, X } from "lucide-react";
import { BrandWordmark } from "@/components/common/brand-wordmark";
import { LanguageFlag } from "@/components/common/language-flag";
import { toPositionLines } from "@/components/new-learning/practice/record/position";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { LeaveSessionConfirm } from "@/components/session/practice/back-to-study-button";
import type { SessionModeV2 } from "@/types/practice-v2";
import { cn } from "@/lib/utils";

/**
 * Brilliant-style step dots: one pill per problem, the current one ringed. The
 * pills are `flex-1` under a fixed cap, so three of them sit at full size while
 * a twenty-problem session compresses evenly instead of overflowing the row.
 */
export function SessionSteps({
  current,
  total,
}: {
  current: number;
  total: number;
}) {
  return (
    <div
      // `w-full`, not `flex-1`: the wrapper is a column now, where `flex-1`
      // would stretch the dots vertically instead of filling the row.
      className="flex w-full items-center justify-center gap-2 lg:gap-3"
      role="progressbar"
      aria-label="Session progress"
      aria-valuemin={1}
      aria-valuemax={total}
      aria-valuenow={current}
    >
      {Array.from({ length: total }, (_, index) => {
        const step = index + 1;

        return (
          <span
            key={index}
            className={cn(
              "h-3 min-w-0 max-w-4 flex-1 rounded-full transition-all duration-200",
              step <= current
                ? "bg-linear-to-b from-[var(--primary-gradient-from)] to-primary shadow-[inset_0_1px_0_rgb(255_255_255/28%)]"
                : "bg-primary/20 ring-1 ring-inset ring-primary/30",
              step === current &&
                "outline-2 outline-offset-[3px] outline-[var(--primary-gradient-from)] shadow-[0_0_16px_color-mix(in_srgb,var(--primary-gradient-from)_50%,transparent),inset_0_1px_0_rgb(255_255_255/30%)]",
            )}
          />
        );
      })}
    </div>
  );
}

/**
 * Which course, and where in it — "Lesson 2" over "Materi 6/6", with the
 * course's flag beside them. Stacked rather than run together on one line so
 * the block stays narrow: it shares its row with the step pills, which have to
 * sit dead centre, and a wide chip here eats the room they centre in.
 *
 * The flag is sized outright, at the 3:2 every one of these flags is drawn on
 * and about as tall as the two lines beside it. It cannot be stretched to
 * them: the flags are `<svg>` with no intrinsic width, so `w-auto` falls back
 * to the 300px CSS default and the thing balloons — and being `shrink-0` it
 * then squeezes the text to nothing, which reads as the lines having vanished.
 *
 * Renders on whatever it is given: a session that resolved no position line
 * (adaptive draws are not standing at any one lesson) still flies the flag,
 * and a record written before the course fields existed still shows the lines.
 */
function SessionPlace({
  langCode,
  courseName,
  position,
}: {
  langCode?: string;
  courseName?: string;
  position?: string[];
}) {
  const lines = toPositionLines(position);
  if (!langCode && lines.length === 0) return null;

  return (
    <div className="flex min-w-0 items-center gap-2">
      {langCode ? (
        <LanguageFlag
          code={langCode}
          name={courseName}
          className="h-7 w-[2.625rem] shrink-0"
        />
      ) : null}
      {lines.length > 0 ? (
        <div className="flex min-w-0 flex-col justify-center leading-tight">
          {lines.map((line) => (
            <span
              key={line}
              className="truncate text-xs  tabular-nums text-muted-foreground"
            >
              {line}
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
}

/**
 * The chrome every session screen sits in: the exit control, the progress
 * header, and the leave confirmation behind it.
 */
export function SessionFrame({
  current,
  total,
  mode,
  wide = false,
  showsProgress = true,
  floats = false,
  desktopOnlyChrome = false,
  className,
  langCode,
  courseName,
  position,
  onExit,
  children,
}: {
  current: number;
  total: number;
  /**
   * A wider column, for a note: prose read end to end needs more room than the
   * problem screens, which are sized around their answer controls.
   */
  wide?: boolean;
  /**
   * The bar sits over scrolling content rather than above it. A note is a page
   * the prose scrolls under, so its exit has to stay reachable at the bottom
   * of a long reading; a soal never scrolls under its own header.
   */
  floats?: boolean;
  /**
   * This frame is one panel of a run that carries its own page chrome. The
   * feed's header holds the wordmark and the corner control for the whole
   * scroll, so the panel draws neither: it keeps only the row that is actually
   * its own — the place, the step dots and the counter.
   */
  desktopOnlyChrome?: boolean;
  /** Layout of the frame inside its parent panel. */
  className?: string;
  /**
   * The pill row and the counter beside it. Off in the mobile feed: a soal
   * there is one panel in a continuous scroll, and a progress readout pinned
   * over every screen of it was noise the scroll itself already answers.
   */
  showsProgress?: boolean;
  /** Reported by the session payload, not chosen here. */
  mode?: SessionModeV2;
  /**
   * The course's flag and the session's place in the syllabus, for the desktop
   * bar. The compact bar leaves them out: at phone width the row has the logo,
   * the counter and the exit to fit already.
   */
  langCode?: string;
  courseName?: string;
  position?: string[];
  /**
   * Left out when the exit lives outside the frame. The mobile feed stacks many
   * of these in one scroll and floats a single exit over all of them, rather
   * than repeating one per panel.
   */
  onExit?: () => void;
  children: ReactNode;
}) {
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false);

  /*
   * The wordmark and the exit belong to the page. Inside a run the feed's own
   * header carries them for every panel at once — which is the point: one that
   * scrolls away with the panel and comes back identical on the next is not a
   * header. What is left to this frame is the panel's own row.
   */
  const drawsPageChrome = !desktopOnlyChrome;
  /*
   * With that row gone too — no pills, no counter, nothing of its own — the
   * bar has nothing left to hold, and an empty one is just 40px pushing the
   * soal down the panel.
   */
  const hasChrome =
    (drawsPageChrome && Boolean(onExit)) || showsProgress || mode === "review";

  return (
    <div
      className={cn(
        hasChrome
          ? desktopOnlyChrome
            ? "flex min-h-full flex-col"
            : "flex h-full flex-col overflow-y-auto"
          : "flex min-h-full flex-col",
        className,
      )}
    >
      {hasChrome ? (
        <>
          {/* Compact: logo + count. The X+pills bar below is desktop only. */}
          {!desktopOnlyChrome ? (
            <div className="w-full shrink-0 border-b border-border/60 bg-background px-3 py-1.5 dark:border-white/10 md:hidden">
              <div className="mx-auto flex h-7 w-full max-w-3xl items-center justify-between gap-3">
                <BrandWordmark className="h-4 shrink-0 [&_img]:h-4 [&_img]:w-auto [&_svg]:h-4 [&_svg]:w-auto" />
                <div className="flex min-w-0 items-center gap-2">
                  {showsProgress ? (
                    <span className="shrink-0 text-xs font-bold tabular-nums text-muted-foreground">
                      {current} / {total}
                    </span>
                  ) : null}
                  {onExit ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => setShowLeaveConfirm(true)}
                      aria-label="Back to course"
                      className="size-7 shrink-0 rounded-full hover:bg-primary hover:text-primary-foreground"
                    >
                      <X className="size-4" />
                    </Button>
                  ) : null}
                </div>
              </div>
            </div>
          ) : null}
          {/*
            One bar, two surfaces. Floating, it is frosted and sticky so a
            note's prose can scroll beneath it and the exit stays reachable at
            the bottom of a long reading; in flow, it is plain, because a soal
            never scrolls under its own header.
          */}
          <div
            className={cn(
              "hidden w-full md:block",
              floats
                ? "sticky top-0 z-20 border-b border-white/40 bg-white/45 px-4 py-2 shadow-[inset_0_-1px_0_0_rgb(255_255_255/70%)] backdrop-blur-xl backdrop-saturate-150 dark:border-white/10 dark:bg-[#1a1a1a]/45 dark:shadow-[inset_0_-1px_0_0_rgb(255_255_255/8%)]"
                : "px-4 pb-6",
              !floats &&
                /*
                  Clear of the run's header, which is laid over this panel
                  rather than stacked above it — without the room, the flag and
                  the place would ride up under the wordmark at `md`, where the
                  panel's column is nearly the full width of the screen.
                */
                (drawsPageChrome ? "pt-3 sm:pt-4" : "pt-16"),
            )}
          >
              {/*
                Two tiers rather than one row. The wordmark and the exit belong
                to the page, so they ride its edges at the very top; the place,
                the dots and the counter belong to the soal, so they sit lower
                on the soal's own `max-w-3xl` column. Levelling all five on one
                line is what left the two ends looking stranded — they were
                pinned to an edge the middle has no relationship to.
              */}
              {drawsPageChrome ? (
              <div className="flex w-full items-center justify-between gap-4 sm:px-4">
                <BrandWordmark className="h-5 shrink-0 [&_img]:h-6 [&_img]:w-auto [&_svg]:h-6 [&_svg]:w-auto" />
                {onExit ? (
                  /*
                   * The same frosted circle the mobile run floats in its
                   * corner, and the one the course cover's HUD carries — which
                   * is what the learner last pressed to get here. Its fill is
                   * the glass rather than a variant's background, so hover is
                   * brightness and the variant's own background stays off.
                   */
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => setShowLeaveConfirm(true)}
                    aria-label="Back to course"
                    className="glass-pill size-10 shrink-0 rounded-full text-primary transition-[filter] hover:bg-transparent hover:text-primary hover:brightness-105 active:brightness-95 dark:text-white dark:hover:bg-transparent dark:hover:text-white"
                  >
                    <X className="size-5" />
                  </Button>
                ) : null}
              </div>
              ) : null}
            {/*
              Three equal thirds, each `min-w-0` so none can claim more than
              its share. That is what puts the pills on the row's true centre —
              and the row is the soal's own column, so they land on the page's
              centre too. Sizing the middle to whatever the place and the
              counter left over is what had them sitting off to one side.

              Dropped whole on a note, which has neither progress nor a place:
              an empty row is just a margin pushing the reading down.
            */}
            {showsProgress || mode === "review" ? (
              <div
                className={cn(
                  "mx-auto flex w-full max-w-3xl items-center gap-4 px-4",
                  // The gap to the wordmark above — which a run's panel has not
                  // got, its header being outside the panel altogether.
                  drawsPageChrome && "mt-4",
                )}
              >
                <div className="flex min-w-0 flex-1 justify-start">
                  <SessionPlace
                    langCode={langCode}
                    courseName={courseName}
                    position={position}
                  />
                </div>
                <div className="flex min-w-0 flex-1 justify-center">
                  {showsProgress ? (
                    <SessionSteps current={current} total={total} />
                  ) : null}
                </div>
                <div className="flex min-w-0 flex-1 items-center justify-end gap-2">
                  {mode === "review" ? (
                    <Badge variant="secondary" className="gap-1.5">
                      <RotateCcw className="size-3.5" />
                      Review
                    </Badge>
                  ) : null}
                  {showsProgress ? (
                    <span className="text-base font-bold tabular-nums lg:text-lg">
                      {current} / {total}
                    </span>
                  ) : null}
                </div>
              </div>
            ) : null}
          </div>
        </>
      ) : null}
      <div
        className={cn(
          "mx-auto flex w-full flex-1 flex-col sm:px-0",
          wide ? "max-w-3xl" : "max-w-3xl",
        )}
      >
        {children}
      </div>
      {drawsPageChrome && onExit ? (
        <LeaveSessionConfirm
          open={showLeaveConfirm}
          onOpenChange={setShowLeaveConfirm}
          onConfirm={onExit}
        />
      ) : null}
    </div>
  );
}
