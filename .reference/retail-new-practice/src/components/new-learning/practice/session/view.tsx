"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { LoadingState } from "@/components/common/state/loading";
import { SessionFrame } from "@/components/new-learning/practice/session/frame";
import { NoteStep } from "@/components/new-learning/practice/session/note-step";
import { ProblemStep } from "@/components/new-learning/practice/session/problem-step";
import {
  isMissingNoteSession,
  isNoteSession,
} from "@/components/new-learning/practice/session/note-session";
import { getLangCodeFromSpeechLang } from "@/lib/speech-lang";
import {
  useSessionRunner,
  type SessionProgress,
  type SessionProgressReport,
} from "@/components/new-learning/practice/session/use-session-runner";
import type {
  SessionDataV2,
  SessionModeV2,
  SubmitSessionDataV2,
} from "@/types/practice-v2";

interface SessionViewProps {
  session: SessionDataV2;
  label: string;
  onExit: () => void;
  /**
   * Advances the sequential flow to the next piece of content. Absent for
   * sessions with no "next" (adaptive, one-off lesson practice).
   */
  onAdvance?: () => void;
  /**
   * The session has been submitted. The practice route navigates to
   * `/practice/[id]/result` — this view no longer renders that screen.
   */
  onSubmitted: (result: SubmitSessionDataV2) => void;
  /** Reports the current problem so the caller can mirror it into the URL. */
  onProblemChange?: (index: number) => void;
  /**
   * BCP 47 tag of the course being practised, handed to the browser's speech
   * recognition for `speaking-algo`.
   */
  speechLang?: string;
  /**
   * The course's flag and the session's place in the syllabus, both resolved
   * at launch. Header decoration only — every screen here works without them.
   */
  langCode?: string;
  courseName?: string;
  position?: string[];
  /**
   * Progress restored from a previous page load. Recordings are not part of it
   * — they live in IndexedDB, and an ungraded one has to be recorded again.
   */
  restoredProgress?: SessionProgress;
  /**
   * Reports answers, grading, the result and where the learner is in the review
   * so the caller can persist them.
   */
  onProgressChange?: (progress: SessionProgressReport) => void;
}

/** Present on practice sessions; a note session has no mode. */
function getSessionMode(session: SessionDataV2): SessionModeV2 | undefined {
  return "session-mode" in session ? session["session-mode"] : undefined;
}

/**
 * The session screen. It picks which of the three states to draw — a reading,
 * a soal, or the empty payload — and leaves the answering to `useSessionRunner`
 * and the chrome to `SessionFrame`.
 */
export function SessionView({
  session,
  label,
  onExit,
  onAdvance,
  onSubmitted,
  onProblemChange,
  restoredProgress,
  onProgressChange,
  speechLang,
  langCode,
  courseName,
  position,
}: SessionViewProps) {
  const runner = useSessionRunner({
    session,
    onAdvance,
    onSubmitted,
    onProblemChange,
    onProgressChange,
    restoredProgress,
    speechLang,
  });

  if (runner.result) {
    return <LoadingState message="Menyiapkan hasil…" />;
  }

  if (isNoteSession(session)) {
    return (
      <NoteStep
        note={session.note}
        isSubmitting={runner.isSubmitting}
        error={runner.error}
        hasNext={Boolean(onAdvance)}
        onSubmit={() =>
          void runner.submitSession({ advance: Boolean(onAdvance) })
        }
        onExit={onExit}
      />
    );
  }

  if (!runner.problem) {
    return (
      <SessionFrame current={1} total={1} onExit={onExit}>
        <Card className="rounded-2xl shadow-sm">
          <CardHeader>
            <CardTitle>
              {isMissingNoteSession(session)
                ? "Belum ada catatan"
                : "Tidak ada soal"}
            </CardTitle>
            <CardDescription>{label}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" className="w-fit" onClick={onExit}>
              Kembali
            </Button>
          </CardContent>
        </Card>
      </SessionFrame>
    );
  }

  return (
    <SessionFrame
      current={runner.index + 1}
      total={runner.problems.length}
      mode={getSessionMode(session)}
      // Sessions already open when the course fields shipped have no
      // `langCode`; their speech tag still names the language.
      langCode={langCode ?? getLangCodeFromSpeechLang(speechLang)}
      courseName={courseName}
      position={position}
      onExit={onExit}
    >
      <div className="flex flex-1 items-start justify-center pb-10">
        <div className="flex w-full min-w-0 flex-col items-stretch gap-6 p-4 sm:pb-6 md:pt-0">
          <ProblemStep
            runner={runner}
            problem={runner.problem}
            speechLang={speechLang}
          />
        </div>
      </div>
    </SessionFrame>
  );
}
