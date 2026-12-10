"use client";

import { useMemo } from "react";
import { PilganSingle } from "@/components/session/practice/quick-practice/pilgan-single";
import {
  joinFeedback,
  legacyBase,
  noop,
  toAnnotations,
  useLegacyAnswer,
  type LegacyPracticeProps,
  type LegacyReviewProps,
} from "@/components/new-learning/practice/types/legacy-adapter";
import type { AnswerDraft } from "./answer";
import type { PilganSingleProblem } from "@/types/quick-practice";
import type { PilganSingleProblemV2 } from "@/types/practice-v2";

/**
 * How long the picked option stays on screen before the session moves on. The
 * answer is sent the moment it is tapped and nothing waits on the response, so
 * this is the whole pause.
 */
const SELECTION_HOLD_MS = 300;

/** `pilgan-single` and `pilgan-single-audio`. */
function toQuestion(problem: PilganSingleProblemV2): PilganSingleProblem {
  return {
    ...legacyBase(problem),
    type: "pilgan-single",
    "text-soal": problem["text-soal"],
    choices: problem.choices,
    // v1 keeps a list of accepted answers; v2 sends the one.
    answers: [problem.answer],
    annotations: toAnnotations(problem),
  };
}

export function PilganSinglePractice({
  problem,
  onChange,
  onSubmit,
  submittedAnswer,
}: LegacyPracticeProps<PilganSingleProblemV2> & { submittedAnswer?: AnswerDraft }) {
  const { record, submit } = useLegacyAnswer(onChange, onSubmit);
  const question = useMemo(() => toQuestion(problem), [problem]);

  return (
    <PilganSingle
      question={question}
      submittedAnswer={typeof submittedAnswer === "number" ? submittedAnswer : undefined}
      // v1 reports done on its own 700ms timer; grading has already started.
      onDone={noop}
      onScore={noop}
      onAnswer={(answer) => {
        record(answer);
        submit(SELECTION_HOLD_MS);
      }}
    />
  );
}

export function PilganSingleReview({
  problem,
  draft,
  skillId,
  feedback,
}: LegacyReviewProps<PilganSingleProblemV2>) {
  const question = useMemo(() => toQuestion(problem), [problem]);

  return (
    <PilganSingle
      mode="explanation"
      onDone={noop}
      onScore={noop}
      skillId={skillId}
      feedbacks={joinFeedback(feedback)}
      question={question}
      userAnswer={typeof draft === "number" ? draft : undefined}
    />
  );
}
