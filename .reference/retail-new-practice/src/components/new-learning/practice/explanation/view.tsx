"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { ArrowShrink02FreeIcons } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { BrandWordmark } from "@/components/common/brand-wordmark";
import { Button } from "@/components/ui/button";
import { ReportButton } from "@/components/session/shared/report";
import { LEGACY_EXPLANATION_TYPES } from "@/components/new-learning/practice/types/problem-types";
import { ProblemExplanation } from "@/components/new-learning/practice/types/problem-view";
import { getQuestionTypeLabel } from "@/components/new-learning/practice/types/labels";
import { ReviewNav } from "@/components/new-learning/practice/explanation/nav";
import { TextExplanation } from "@/components/new-learning/practice/explanation/text";
import { getAnswerKey } from "@/components/new-learning/practice/explanation/answer-key";
import {
  getAnnotations,
  getExplanationText,
  getPromptText,
} from "@/components/new-learning/practice/explanation/problem-text";
import type { AnswerDraft } from "@/components/new-learning/practice/types/answer";
import {
  readSoalFeedback,
  type PracticeProblemV2,
  type SoalStatsV2,
} from "@/types/practice-v2";

interface PracticeV2ExplanationViewProps {
  problems: PracticeProblemV2[];
  drafts: Record<string, AnswerDraft>;
  soalsStats: SoalStatsV2[];
  onBack: () => void;
  /**
   * The session's own skill. Only a fallback now: the recap follows the soal,
   * since a session drawn across skills has no single one.
   */
  skillId?: string;
  /** Whether the recap note belongs on this session's review at all. */
  showsRecap?: boolean;
  /** Lets the v1 speaking review screens read the recording back. */
  sessionId?: string;
  /** Soal to open on, restored from a previous page load. */
  initialIndex?: number;
  /** Reports the soal being read so it can be persisted. */
  onIndexChange?: (index: number) => void;
  /** BCP 47 tag for the word-by-word playback on the pronunciation review. */
  speechLang?: string;
}

/**
 * Review for a finished v2 session. Chrome matches the practice/result
 * screens: the same page wash, a quiet header, and theme-gradient pills
 * instead of v1's red bar. The body is still the v1 explanation for types
 * it already covers.
 */
export function PracticeV2ExplanationView({
  problems,
  drafts,
  soalsStats,
  onBack,
  skillId,
  showsRecap = true,
  sessionId,
  initialIndex,
  onIndexChange,
  speechLang,
}: PracticeV2ExplanationViewProps) {
  const [index, setIndex] = useState(initialIndex ?? 0);

  useEffect(() => {
    onIndexChange?.(index);
    // The callback is recreated every render by the caller; the index is what
    // this reports on.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  const statById = useMemo(
    () => new Map(soalsStats.map((stat) => [stat["soal-id"], stat])),
    [soalsStats],
  );

  const problem = problems[index];

  if (!problem) {
    return (
      <div className="practice-page flex h-full min-h-svh flex-col items-center justify-center gap-4 px-6">
        <p className="text-sm text-muted-foreground">
          Tidak ada soal untuk dibahas.
        </p>
        <Button variant="outline" onClick={onBack}>
          Kembali ke hasil
        </Button>
      </div>
    );
  }

  const soalId = problem["soal-id"];
  const stat = statById.get(soalId);
  const draft = drafts[soalId] ?? null;
  const answerKey = getAnswerKey(problem, draft);
  const explanation = getExplanationText(problem);
  const prompt = getPromptText(problem);
  /*
   * The v1 review screen already draws the prompt, the answer key, the
   * explanation and the grader's notes, so for the types it covers this view
   * contributes only the chrome around it — anything drawn here as well would
   * appear twice.
   */
  const usesLegacyReview = LEGACY_EXPLANATION_TYPES.has(problem.type);
  /*
   * The recap follows the soal, not the session: adaptive and lesson practice
   * draw across skills, so each soal carries its own. `skillId` is the
   * session's, kept for payloads issued before the per-soal field existed.
   * Left undefined, the review screens fetch no note and render no recap.
   */
  const recapSkillId = showsRecap
    ? (problem["skill-id"] ?? skillId)
    : undefined;

  return (
    <div className="practice-page flex h-full min-h-svh flex-col overflow-hidden">
      <header className="relative w-full shrink-0 border-b border-border py-1.5 dark:border-white/12 md:py-2">
        <BrandWordmark
          className="absolute top-1/2 left-6 hidden h-8 -translate-y-1/2 md:block"
          priority
        />

        <div className="flex h-7 w-full items-center justify-between gap-3 px-3 md:hidden">
          <BrandWordmark className="h-4 shrink-0 [&_img]:h-4 [&_img]:w-auto [&_svg]:h-4 [&_svg]:w-auto" priority />
          <p className="shrink-0 text-xs font-bold tabular-nums text-muted-foreground">
            {index + 1}/{problems.length}
          </p>
        </div>

        <div className="mx-auto hidden w-full max-w-4xl items-center justify-between px-4 md:flex">
          <div className="flex min-w-0 items-center gap-3">
            <Button
              type="button"
              variant="ghost"
              onClick={onBack}
              aria-label="Back"
              className="h-9 shrink-0 px-0 text-muted-foreground hover:bg-transparent hover:text-foreground"
            >
              <ArrowLeft className="size-4" />
              <span>Back</span>
            </Button>
            <h1 className="text-lg font-bold ml-2.5">Pembahasan</h1>
          </div>
          <p className="shrink-0 text-sm font-semibold tabular-nums text-muted-foreground">
            {index + 1}/{problems.length}
          </p>
        </div>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto grid w-full max-w-3xl grid-cols-1 gap-5 px-4 pt-5 pb-8 md:max-w-4xl md:grid-cols-[auto_minmax(0,1fr)] md:gap-10">
          <aside className="sticky top-5 hidden self-start md:block">
            <ReviewNav
              problems={problems}
              statById={statById}
              current={index}
              onNavigate={setIndex}
              orientation="vertical"
            />
          </aside>

          <div className="flex min-w-0 flex-col gap-5">
            <div className="flex w-full items-start justify-between">
              <div className="flex flex-col">
                <p className="text-sm text-muted-foreground">Tipe Soal</p>
                <p className="font-medium">
                  {getQuestionTypeLabel(problem.type)}
                </p>
              </div>
              <ReportButton
                compact
                prosetId={problem["proset-id"]}
                soalId={soalId}
              />
            </div>

            {usesLegacyReview ? (
              <ProblemExplanation
                key={soalId}
                problem={problem}
                draft={draft}
                sessionId={sessionId}
                accuracy={stat?.accuracy}
                skillId={recapSkillId}
                feedback={readSoalFeedback(stat)}
                speechLang={speechLang}
                recognizedText={stat?.["recognized-text"]}
                wordDetails={stat?.["word-details"]}
              />
            ) : answerKey.kind === "text" ? (
              <TextExplanation
                key={soalId}
                prompt={prompt}
                annotations={getAnnotations(problem)}
                rows={answerKey.rows}
                explanation={explanation}
                feedback={readSoalFeedback(stat)}
                accuracy={stat?.accuracy}
                skillId={recapSkillId}
              />
            ) : (
              <p className="w-full text-sm text-muted-foreground">
                Soal ini tidak menyertakan pembahasan.
              </p>
            )}
          </div>
        </div>
      </div>

      <footer className="shrink-0 border-t border-white/40 bg-white/45 px-2 shadow-[inset_0_1px_0_0_rgb(255_255_255/70%)] backdrop-blur-xl backdrop-saturate-150 md:hidden dark:border-white/10 dark:bg-background/45 dark:shadow-[inset_0_-1px_0_0_rgb(255_255_255/8%)]">
        <div className="mx-auto flex min-h-14 w-full max-w-3xl items-center">
          <div className="min-w-0 flex-1 overflow-hidden">
            <ReviewNav
              problems={problems}
              statById={statById}
              current={index}
              onNavigate={setIndex}
            />
          </div>
          <div
            aria-hidden
            className="mx-2 w-px shrink-0 self-stretch bg-border dark:bg-white/15"
          />
          <Button
            type="button"
            variant="ghost"
            onClick={onBack}
            className="h-9 w-auto shrink-0 gap-1.5 rounded-full px-2 text-muted-foreground hover:bg-white/60 hover:text-foreground dark:hover:bg-white/10"
          >
            <HugeiconsIcon icon={ArrowShrink02FreeIcons} className="size-4" />
            <span className="text-sm font-medium">Hasil</span>
          </Button>
        </div>
      </footer>
    </div>
  );
}
