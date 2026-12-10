"use client";

import { useEffect, useRef, useState } from "react";
import { isPaywallError } from "@/lib/paywall";
import { LearningScrollFeed, usesLearningScrollFeed } from "../mobile/feed";
import { useTransitionRouter } from "next-view-transitions";
import { LoadingState } from "@/components/common/state/loading";
import { PracticeV2SessionResult } from "@/components/new-learning/practice/result/view";
import {
  clearStoredSessionV2,
  getPracticeReturnTo,
  isSequentialWalk,
  type SessionContinuationV2,
  type StoredSessionV2,
} from "@/components/new-learning/practice/record/storage";
import {
  practiceExplanationPath,
  practiceSessionPath,
  requestSessionContinuation,
  requestSessionStats,
  storeContinuedSession,
} from "@/components/new-learning/practice/record/routes";
import { useStoredSession } from "@/components/new-learning/practice/record/use-stored-session";

function getResultTitle(continuation: SessionContinuationV2 | null) {
  if (continuation === "adaptive" || continuation === "adaptive-speaking") {
    return "Fast Track completed!";
  }

  if (
    typeof continuation === "object" &&
    continuation?.kind === "lesson-speaking"
  ) {
    return "Speaking Practice completed!";
  }

  if (continuation === "lesson" || continuation === "subcourse") {
    return "Lesson completed!";
  }

  return "Practice completed!";
}

export function PracticeResultPage({ sessionId }: { sessionId: string }) {
  const router = useTransitionRouter();
  const { stored, persist } = useStoredSession(sessionId);
  const [error, setError] = useState<string | null>(null);
  const [isAdvancing, setIsAdvancing] = useState(false);
  const feedRecord = useRef<StoredSessionV2 | null>(null);
  const lockFeed = useRef(false);

  if (stored && usesLearningScrollFeed(stored.continuation)) {
    lockFeed.current = true;
    feedRecord.current ??= stored;
  }

  useEffect(() => {
    if (stored === null) {
      router.replace("/courses");
      return;
    }

    if (stored && !stored.result) {
      router.replace(practiceSessionPath(sessionId));
    }
  }, [stored, sessionId, router]);

  if (stored === undefined || stored === null || !stored.result) {
    return <LoadingState message="Memuat hasil…" />;
  }

  if (
    stored &&
    lockFeed.current &&
    usesLearningScrollFeed(stored.continuation)
  ) {
    return <LearningScrollFeed record={feedRecord.current ?? stored} />;
  }

  const record = stored;
  const result = stored.result;

  function handleBack() {
    const returnTo = getPracticeReturnTo(record);
    clearStoredSessionV2();
    router.replace(returnTo);
  }

  function handleReview() {
    persist({ review: { open: true, index: 0 } });
    router.push(practiceExplanationPath(sessionId));
  }

  function restartSession() {
    persist({
      drafts: {},
      gradedIds: [],
      pronunciationResults: {},
      index: 0,
      result: null,
      review: { open: false, index: 0 },
    });
    router.replace(practiceSessionPath(sessionId));
  }

  async function handleContinue() {
    if (isAdvancing) return;

    if (!record.continuation) {
      restartSession();
      return;
    }

    setIsAdvancing(true);
    setError(null);

    try {
      const [response, stats] = await Promise.all([
        requestSessionContinuation(record),
        requestSessionStats(record.subcourseId),
      ]);
      if ("error" in response) {
        if (!isPaywallError(response)) setError(response.error);
        return;
      }

      const next = storeContinuedSession(record, response.data, stats);
      router.replace(practiceSessionPath(next.sessionId));
    } catch (advanceError) {
      setError(
        advanceError instanceof Error
          ? advanceError.message
          : "Gagal memuat konten berikutnya",
      );
    } finally {
      setIsAdvancing(false);
    }
  }

  return (
    /*
     * `min-h-svh`, never a fixed `h-svh`: on a short phone the result column is
     * taller than the viewport, and a fixed height would centre it against a
     * box it does not fit — the top of the card slides under the wordmark and
     * out of reach. Growing past the viewport lets the route layout scroll it.
     */
    <div className="practice-page flex min-h-svh flex-1 flex-col">
      {error ? (
        <div
          role="alert"
          className="absolute inset-x-4 top-4 z-70 rounded-xl border border-destructive bg-background p-4 text-sm text-destructive shadow-md"
        >
          {error}
        </div>
      ) : null}
      <PracticeV2SessionResult
        result={result}
        title={getResultTitle(record.continuation)}
        position={record.position}
        showsVerdict={isSequentialWalk(record.continuation)}
        onBack={handleBack}
        onContinue={() => void handleContinue()}
        onReview={handleReview}
        continueLabel={isAdvancing ? "Memuat…" : "Continue"}
      />
    </div>
  );
}
