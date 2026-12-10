"use client";

import { useEffect, useRef, useState } from "react";
import { isPaywallError } from "@/lib/paywall";
import { LearningScrollFeed, usesLearningScrollFeed } from "../mobile/feed";
import { useTransitionRouter } from "next-view-transitions";
import { LoadingState } from "@/components/common/state/loading";
import { SessionView } from "@/components/new-learning/practice/session/view";
import {
  clearStoredSessionV2,
  getPracticeReturnTo,
} from "@/components/new-learning/practice/record/storage";
import {
  practiceResultPath,
  practiceSessionPath,
  requestSessionContinuation,
  requestSessionStats,
  storeContinuedSession,
} from "@/components/new-learning/practice/record/routes";
import { useStoredSession } from "@/components/new-learning/practice/record/use-stored-session";
import type { SubmitSessionDataV2 } from "@/types/practice-v2";

export function PracticeSessionPage({ sessionId }: { sessionId: string }) {
  const router = useTransitionRouter();
  const { stored, persist } = useStoredSession(sessionId);
  const [error, setError] = useState<string | null>(null);
  const [isAdvancing, setIsAdvancing] = useState(false);
  const feedRecord = useRef<typeof stored>(null);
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

    if (stored?.result && !usesLearningScrollFeed(stored.continuation)) {
      router.replace(practiceResultPath(sessionId));
    }
  }, [stored, sessionId, router]);

  useEffect(() => {
    const lang = stored?.speechLang?.toLowerCase();
    if (lang !== "ja" && !lang?.startsWith("ja-")) return;

    /*
     * Kuromoji's dictionary is intentionally server-side, but its first load
     * is noticeable if it begins only after the learner stops speaking. Warm
     * it while the Japanese session is being read instead, so the real kanji
     * transcript conversion is already hot by the time a speaking soal ends.
     */
    void fetch("/api/japanese-reading", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: "日本語" }),
    }).catch((warmupError) => {
      console.warn(
        "Failed to warm Japanese transcript normalizer:",
        warmupError,
      );
    });
  }, [stored?.speechLang]);

  if (stored && lockFeed.current && usesLearningScrollFeed(stored.continuation)) {
    return <LearningScrollFeed record={feedRecord.current ?? stored} />;
  }

  if (stored === undefined || stored === null || stored.result) {
    return <LoadingState message="Memuat sesi…" />;
  }

  const record = stored;

  function handleSubmitted(result: SubmitSessionDataV2) {
    persist({ result, review: { open: false, index: 0 } });
    router.replace(practiceResultPath(sessionId));
  }

  function handleExit() {
    const returnTo = getPracticeReturnTo(record);
    clearStoredSessionV2();
    router.replace(returnTo);
  }

  async function handleAdvance() {
    if (isAdvancing || !record.continuation) {
      handleExit();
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
    <div className="flex h-svh flex-col">
      {error ? (
        <div
          role="alert"
          className="absolute inset-x-4 top-4 z-70 rounded-xl border border-destructive bg-background p-4 text-sm text-destructive shadow-md"
        >
          {error}
        </div>
      ) : null}
      <SessionView
        key={record.session["session-id"]}
        session={record.session}
        label={record.label}
        speechLang={record.speechLang}
        langCode={record.langCode}
        courseName={record.courseName}
        position={record.position}
        onExit={handleExit}
        onSubmitted={handleSubmitted}
        onAdvance={record.continuation ? () => void handleAdvance() : undefined}
        onProblemChange={(index) => persist({ index })}
        onProgressChange={(progress) => persist(progress)}
        restoredProgress={{
          drafts: record.drafts,
          gradedIds: record.gradedIds,
          pronunciationResults: record.pronunciationResults ?? {},
          scores: record.scores ?? {},
          feedback: record.feedback ?? {},
          index: record.index,
          result: record.result,
          review: record.review,
        }}
      />
    </div>
  );
}
