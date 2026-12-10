"use client";

import { ArrowRight } from "lucide-react";
import { PracticeSubmitButton } from "@/components/session/practice/submit-button";
import { PracticeV2NoteView } from "@/components/new-learning/practice/note-view";
import { noteReadingLabel } from "@/components/new-learning/practice/note-reading-time";
import { ReportNotesButton } from "@/components/courses/[id]/notes/report-notes-button";
import { SessionFrame } from "@/components/new-learning/practice/session/frame";
import type { PracticeNoteV2 } from "@/types/practice-v2";

/**
 * A session that is one reading rather than a set of soals. Its only control
 * submits: "Lanjut" when the sequential flow has something after it, "Submit
 * sesi" when it is the end of the walk.
 */
export function NoteStep({
  note,
  isSubmitting,
  error,
  hasNext,
  onSubmit,
  onExit,
}: {
  note: PracticeNoteV2;
  isSubmitting: boolean;
  error: string | null;
  /** There is following content, so the button continues rather than ends. */
  hasNext: boolean;
  onSubmit: () => void;
  onExit: () => void;
}) {
  return (
    <SessionFrame
      current={1}
      total={1}
      /*
       * The same bar as a soal — wordmark on one edge, the glass exit on the
       * other — with nothing between them, since a reading has no progress to
       * report. `floats` keeps it over the prose scrolling under it.
       */
      showsProgress={false}
      floats
      wide
      onExit={onExit}
    >
      {/*
       * Note HTML arrives with its own surface — heading, formula panel,
       * dialog blocks — so wrapping it in a Card stacked a second background
       * and shadow around it. The panel underneath is the only chrome this
       * needs.
       */}
      <div className="flex flex-1 flex-col">
        {/*
         * No card fill. On a phone `bg-card` sat as a second box on the
         * page wash, and the note HTML already brings its own blocks.
         * Extra bottom padding keeps the last line clear of the sticky bar.
         */}
        <div className="px-4 py-4 pb-[calc(5rem+env(safe-area-inset-bottom))] [--note-gutter:1rem]">
          {/*
            How long the reading takes, and the way to report it — above the
            note's own title, the way the phone drawer already runs them. They
            used to live in the header bar, where the reading time read as the
            page's name and reporting had nowhere to go at all.
          */}
          <div className="mb-3 flex items-center justify-between gap-2">
            <p className="min-w-0 truncate text-sm font-medium text-muted-foreground">
              {noteReadingLabel(note.content)}
            </p>
            <ReportNotesButton
              noteId={note["note-id"]}
              noteTitle={note.title}
              labeled
              className="shrink-0"
            />
          </div>
          <PracticeV2NoteView
            note={note}
            imageReport={{ noteId: note["note-id"] }}
          />
          {error ? (
            <p className="text-destructive mt-4 text-sm">{error}</p>
          ) : null}
        </div>

        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-white/40 bg-white/45 px-3 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] shadow-[inset_0_1px_0_0_rgb(255_255_255/70%)] backdrop-blur-xl backdrop-saturate-150 dark:border-white/10 dark:bg-[#1a1a1a]/45 dark:shadow-[inset_0_1px_0_0_rgb(255_255_255/8%)]">
          <div className="mx-auto flex w-full max-w-3xl justify-center">
            <PracticeSubmitButton
              loading={isSubmitting}
              disabled={isSubmitting}
              onClick={onSubmit}
              className="h-10 w-full rounded-lg text-sm md:w-auto md:min-w-40"
            >
              {hasNext ? "Lanjut" : "Submit sesi"}
              <ArrowRight aria-hidden className="size-3.5" />
            </PracticeSubmitButton>
          </div>
        </div>
      </div>
    </SessionFrame>
  );
}
