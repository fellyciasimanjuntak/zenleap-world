"use client";

import { useCallback, useRef } from "react";

import { restorePlaybackAfterPracticeRecording } from "@/lib/practice-audio-coordination";
import type { AnswerDraft } from "@/components/new-learning/practice/types/answer";
import {
  CategorizePractice,
  CategorizeReview,
} from "@/components/new-learning/practice/types/categorize";
import {
  EssayPractice,
  EssayReview,
} from "@/components/new-learning/practice/types/essay";
import {
  OrderingPractice,
  OrderingReview,
} from "@/components/new-learning/practice/types/ordering";
import {
  PairingPractice,
  PairingReview,
} from "@/components/new-learning/practice/types/pairing";
import {
  PilganMultiPractice,
  PilganMultiReview,
} from "@/components/new-learning/practice/types/pilgan-multi";
import {
  PilganSinglePractice,
  PilganSingleReview,
} from "@/components/new-learning/practice/types/pilgan-single";
import {
  PronunciationPractice,
  PronunciationReview,
} from "@/components/new-learning/practice/types/pronunciation";
import {
  QnaPractice,
  QnaReview,
} from "@/components/new-learning/practice/types/qna";
import {
  SequencingPractice,
  SequencingReview,
} from "@/components/new-learning/practice/types/sequencing";
import {
  SpeakingPractice,
  SpeakingReview,
} from "@/components/new-learning/practice/types/speaking";
import { SpeakingAlgoPractice } from "@/components/new-learning/practice/types/speaking-algo";
import type { WordDetail } from "@/types/speaking-practice";
import type { PracticeProblemV2 } from "@/types/practice-v2";

interface ProblemViewProps {
  problem: PracticeProblemV2;
  /** Persisted answer for a completed question retained in the mobile feed. */
  submittedAnswer?: AnswerDraft;
  onChange: (draft: AnswerDraft) => void;
  /** Fired by the v1 components' own Submit button. */
  onSubmit?: (answer: AnswerDraft, holdMs?: number) => void;
  /** Report a prepared audio answer without submitting it. */
  onRecordingReady?: (blob: Blob, duration: number) => void;
  disabled?: boolean;
  /**
   * Reports whether a recorder on this problem is live, so the session can
   * hold Submit back until the learner has stopped.
   */
  onRecordingChange?: (recording: boolean) => void;
  /** BCP 47 tag of the course being practised, for `speaking-algo`. */
  speechLang?: string;
  /**
   * The answer saved for this soal, graded or not. Renderers that can start
   * from one take it, so a reload mid-soal does not throw the work away.
   */
  draft?: AnswerDraft;
}

/** Answering one problem, with the renderer in `types/` for its type. */
export function ProblemView({
  problem,
  submittedAnswer,
  draft,
  onChange,
  onSubmit,
  onRecordingReady,
  disabled,
  onRecordingChange,
  speechLang,
}: ProblemViewProps) {
  const handlers = { onChange, onSubmit };

  // Only a recorder that was live on this problem hands the session back:
  // every problem reports `false` on mount, including while another records.
  const wasRecordingRef = useRef(false);
  const recordingChangeRef = useRef(onRecordingChange);
  recordingChangeRef.current = onRecordingChange;
  const handleRecordingChange = useCallback((recording: boolean) => {
    if (wasRecordingRef.current && !recording) {
      restorePlaybackAfterPracticeRecording();
    }
    wasRecordingRef.current = recording;
    recordingChangeRef.current?.(recording);
  }, []);

  switch (problem.type) {
    case "pilgan-single":
    case "pilgan-single-audio":
      return <PilganSinglePractice problem={problem} submittedAnswer={submittedAnswer} {...handlers} />;

    case "pilgan-multi":
    case "pilgan-multi-audio":
      return <PilganMultiPractice problem={problem} {...handlers} />;

    case "sequencing":
    case "sequencing-math":
      return <SequencingPractice problem={problem} {...handlers} />;

    case "ordering":
    case "ordering-math":
      return <OrderingPractice problem={problem} {...handlers} />;

    case "pairing":
      return <PairingPractice problem={problem} draft={draft} {...handlers} />;

    case "categorize":
      return <CategorizePractice problem={problem} {...handlers} />;

    case "qna":
    case "qna-audio":
    case "qna-algo":
    case "qna-listening-algo":
      return <QnaPractice problem={problem} {...handlers} />;

    case "essay":
    case "essay-audio":
      return <EssayPractice problem={problem} {...handlers} />;

    case "speaking-algo":
      return (
        <SpeakingAlgoPractice
          problem={problem}
          onChange={onChange}
          onRecordingChange={handleRecordingChange}
          disabled={disabled}
          speechLang={speechLang}
        />
      );

    case "speaking":
      return (
        <SpeakingPractice
          problem={problem}
          onChange={onChange}
          onRecordingReady={onRecordingReady}
          onRecordingChange={handleRecordingChange}
          disabled={disabled}
        />
      );

    case "pronunciation":
      return (
        <PronunciationPractice
          problem={problem}
          onChange={onChange}
          onRecordingReady={onRecordingReady}
          onRecordingChange={handleRecordingChange}
          disabled={disabled}
        />
      );

    default:
      // A type this build does not know yet: show the payload, not nothing.
      return (
        <pre className="bg-muted overflow-auto rounded-lg p-4 text-xs">
          {JSON.stringify(problem, null, 2)}
        </pre>
      );
  }
}

/**
 * Reviewing one graded problem with the v1 review screen for its type. `null`
 * for the types no v1 review screen covers (`speaking-algo`), so the caller can
 * fall back to its own rendering.
 */
export function ProblemExplanation({
  problem,
  draft,
  sessionId,
  accuracy,
  skillId,
  feedback,
  speechLang,
  recognizedText,
  wordDetails,
}: {
  problem: PracticeProblemV2;
  draft: AnswerDraft;
  /** The v1 speaking screens read the recording back by session and soal. */
  sessionId?: string;
  /** Per-soal accuracy, which v1 shows as the pronunciation score. */
  accuracy?: number;
  skillId?: string;
  /** Per-soal grader notes, as `POST /submit-session` returns them. */
  feedback?: string[];
  /** BCP 47 tag for the word-by-word playback on the pronunciation review. */
  speechLang?: string;
  /** Transcript returned by the practice-v2 pronunciation grader. */
  recognizedText?: string;
  /** Per-word accuracy from `soals-stats`, for the pronunciation review. */
  wordDetails?: WordDetail[];
}) {
  const review = { draft, skillId, feedback };

  switch (problem.type) {
    case "pilgan-single":
    case "pilgan-single-audio":
      return <PilganSingleReview problem={problem} {...review} />;

    case "pilgan-multi":
    case "pilgan-multi-audio":
      return <PilganMultiReview problem={problem} {...review} />;

    case "sequencing":
    case "sequencing-math":
      return <SequencingReview problem={problem} {...review} />;

    case "ordering":
    case "ordering-math":
      return <OrderingReview problem={problem} {...review} />;

    case "pairing":
      return <PairingReview problem={problem} {...review} />;

    case "categorize":
      return <CategorizeReview problem={problem} {...review} />;

    case "qna":
    case "qna-audio":
    case "qna-algo":
    case "qna-listening-algo":
      return <QnaReview problem={problem} {...review} />;

    case "essay":
    case "essay-audio":
      return <EssayReview problem={problem} {...review} />;

    case "speaking":
      return (
        <SpeakingReview
          problem={problem}
          sessionId={sessionId}
          skillId={skillId}
          feedback={feedback}
          accuracy={accuracy}
        />
      );

    case "pronunciation":
      return (
        <PronunciationReview
          problem={problem}
          sessionId={sessionId}
          accuracy={accuracy}
          skillId={skillId}
          feedback={feedback}
          speechLang={speechLang}
          recognizedText={recognizedText}
          wordDetails={wordDetails}
        />
      );

    default:
      return null;
  }
}
