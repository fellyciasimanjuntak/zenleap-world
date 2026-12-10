"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { notesCSS } from "@/components/courses/[id]/notes/content-styles";
import { prepareSectionHtml } from "@/components/courses/[id]/notes/prepare-section-html";
import { NoteImageReportButtons } from "@/components/courses/[id]/notes/report-image-button";
import { useNotesContent } from "@/components/courses/[id]/notes/use-notes-content";
import { HtmlWithMath } from "@/components/ui/html-with-math";
import { hideBrokenImages } from "@/lib/notes-image";
import { cn } from "@/lib/utils";
import type { PracticeNoteV2 } from "@/types/practice-v2";

const IMAGE_SRC_PATTERN = /<img\b[^>]*\bsrc=["']([^"']+)["']/gi;

function preloadNoteImages(html: string) {
  for (const match of html.matchAll(IMAGE_SRC_PATTERN)) {
    const src = match[1];
    if (!src) continue;
    const image = new Image();
    image.src = src;
  }
}

/**
 * Note content rendered the way v1 notes are (see `Recap` and the course notes
 * panel): `notesCSS` for the document typography, and `useNotesContent` to turn
 * each `[data-ann-id]` span into a dashed pill that plays its clip on click.
 *
 * `TextWithAnnotations` — right for practice problems — swaps those spans for a
 * full player with a badge and a waveform, which cuts a note's prose in half
 * wherever an annotated phrase sits mid-sentence.
 */
export function PracticeV2NoteView({
  note,
  imageReport,
}: {
  note: PracticeNoteV2;
  /** Adds a report button on each image; `note-id` here is the real note id. */
  imageReport?: { noteId: string; sectionIdx?: number; nested?: boolean };
}) {
  const contentRef = useRef<HTMLDivElement>(null);
  const preparedContent = useMemo(
    () => prepareSectionHtml(note.content).bodyHtml,
    [note.content],
  );

  useLayoutEffect(() => {
    preloadNoteImages(preparedContent);
    contentRef.current?.querySelectorAll("img").forEach((image) => {
      image.loading = "eager";
      image.decoding = "async";
    });
    hideBrokenImages(contentRef.current);
  }, [preparedContent]);

  useNotesContent(note.annotations, contentRef);

  return (
    <div ref={contentRef} className={cn(notesCSS, "notes-bleed-images")}>
      <HtmlWithMath html={preparedContent} />
      {imageReport ? (
        <NoteImageReportButtons
          containerRef={contentRef}
          noteId={imageReport.noteId}
          sectionIdx={imageReport.sectionIdx}
          nested={imageReport.nested}
        />
      ) : null}
    </div>
  );
}
