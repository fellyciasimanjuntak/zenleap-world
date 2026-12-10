"use client";

import { useRef } from "react";
import {
  PracticeSubmitButton,
  PracticeSubmitHiddenContext,
  PracticeSubmittingContext,
} from "@/components/session/practice/submit-button";
import { ReportButton } from "@/components/session/shared/report";
import { LEGACY_PROBLEM_TYPES } from "@/components/new-learning/practice/types/problem-types";
import { ProblemView } from "@/components/new-learning/practice/types/problem-view";
import { PronunciationReview } from "@/components/new-learning/practice/types/pronunciation";
import { getQuestionTypeLabel } from "@/components/new-learning/practice/types/labels";
import { isAnswerReady } from "@/components/new-learning/practice/types/answer";
import type { SessionRunner } from "@/components/new-learning/practice/session/use-session-runner";
import type { PracticeProblemV2 } from "@/types/practice-v2";
import { cn } from "@/lib/utils";

/**
 * One soal on screen: its type, the renderer for its family, and the single
 * control that moves the session on.
 *
 * Which control that is depends on where the soal stands. Legacy renderers
 * carry their own submit button; a graded pronunciation shows its score screen
 * with Continue attached to it; a graded speaking has already been uploaded in
 * the background and only needs Continue. Everything else gets Submit.
 */
export function ProblemStep({
  runner,
  problem,
  speechLang,
  readOnly = false,
}: {
  runner: SessionRunner;
  /** Narrowed by the caller, so this never has to re-check for `undefined`. */
  problem: PracticeProblemV2;
  speechLang?: string;
  /**
   * The soal as answered, with nothing left to press. The mobile feed keeps a
   * graded soal on screen above its pembahasan, so the learner can scroll back
   * to the question. Pass the saved draft back to supported renderers as well
   * as locking controls, so a reload retains the selected answer.
   */
  readOnly?: boolean;
}) {
  const {
    sessionId,
    draft,
    isGraded,
    isGrading,
    isSubmitting,
    isLast,
    isRecording,
    setIsRecording,
    error,
    pronunciationResults,
    submitSession,
    gradeCurrent,
    gradeAndContinue,
    submitAudioRecording,
    updateDraft,
    goToNext,
  } = runner;

  const recordingRef = useRef<{
    blob: Blob;
    duration: number;
    soalId: string;
  } | null>(null);

  const soalId = problem["soal-id"];
  const isGradedPronunciation =
    isGraded && problem.type === "pronunciation" && !readOnly;

  function continueOrFinish() {
    if (isLast) void submitSession();
    else goToNext();
  }

  return (
    <>
      <div className="flex w-full flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <p className="text-base">Tipe Soal:</p>
          <p className="font-medium">{getQuestionTypeLabel(problem.type)}</p>
        </div>
        <ReportButton compact prosetId={problem["proset-id"]} soalId={soalId} />
      </div>

      <div className="flex w-full flex-col gap-5">
        <PracticeSubmittingContext.Provider value={isGrading || isSubmitting}>
          {isGradedPronunciation ? (
            <PronunciationReview
              key={soalId}
              problem={problem}
              sessionId={sessionId}
              accuracy={pronunciationResults[soalId]?.accuracy}
              skillId={problem["skill-id"]}
              speechLang={speechLang}
              recognizedText={pronunciationResults[soalId]?.["recognized-text"]}
              wordDetails={pronunciationResults[soalId]?.["word-details"]}
              compactReview
              afterScore={
                <div className="flex w-full justify-center">
                  <PracticeSubmitButton
                    loading={isSubmitting}
                    onClick={continueOrFinish}
                    className="rounded-xl text-base"
                  >
                    {isLast ? "Lihat Hasil" : "Continue"}
                  </PracticeSubmitButton>
                </div>
              }
            />
          ) : (
            /*
             * Only the renderer is wrapped. Its Submit is spent once the soal
             * is answered — the feed keeps the question on screen above its
             * pembahasan, where a dead button is just clutter — while the
             * Continue beside `PronunciationReview` above stays outside this
             * and survives grading.
             */
            <PracticeSubmitHiddenContext.Provider value={readOnly}>
              <ProblemView
                key={soalId}
                problem={problem}
                submittedAnswer={readOnly ? draft : undefined}
                draft={draft}
                onChange={updateDraft}
                onSubmit={(answer, holdMs) =>
                  void gradeAndContinue(answer, holdMs)
                }
                onRecordingReady={(blob, duration) => {
                  recordingRef.current = { blob, duration, soalId };
                }}
                disabled={isGraded || isGrading || readOnly}
                onRecordingChange={setIsRecording}
                speechLang={speechLang}
              />
            </PracticeSubmitHiddenContext.Provider>
          )}
        </PracticeSubmittingContext.Provider>

        {error ? <p className="text-destructive text-sm">{error}</p> : null}

        {/* Legacy renderers carry their own submit button. */}
        <div
          className={cn(
            "mt-1 flex w-full flex-wrap items-center justify-center gap-3",
            readOnly && "invisible pointer-events-none",
            (LEGACY_PROBLEM_TYPES.has(problem.type) || isGradedPronunciation) &&
              "hidden",
          )}
        >
          {isGraded && problem.type === "speaking" ? (
            <PracticeSubmitButton
              loading={isSubmitting}
              disabled={isSubmitting}
              onClick={continueOrFinish}
              className="rounded-xl text-base"
            >
              {isLast ? "Lihat Hasil" : "Continue"}
            </PracticeSubmitButton>
          ) : isGraded || LEGACY_PROBLEM_TYPES.has(problem.type) ? null : (
            <PracticeSubmitButton
              loading={isGrading || isSubmitting}
              disabled={
                isRecording ||
                isGrading ||
                isSubmitting ||
                !isAnswerReady(problem, draft)
              }
              onClick={() => {
                const recording = recordingRef.current;
                if (
                  (problem.type === "pronunciation" ||
                    problem.type === "speaking") &&
                  recording?.soalId === soalId &&
                  recording.blob === draft
                ) {
                  void submitAudioRecording(recording.blob, recording.duration);
                } else if (problem.type === "pronunciation") {
                  void gradeCurrent();
                } else {
                  void gradeAndContinue();
                }
              }}
              className="rounded-xl text-base"
            >
              Submit
            </PracticeSubmitButton>
          )}
        </div>
      </div>
    </>
  );
}
