"use client";

import {
  AnnotationImages,
  splitImageAnnotations,
} from "@/components/ui/annotation-images";
import { TextWithAnnotations } from "@/components/ui/text-with-annotations";
import { HtmlWithMath } from "@/components/ui/html-with-math";
import { splitProblemPrompt } from "@/components/session/practice/problem-prompt-parts";
import { SOAL_TEXT_CLASS } from "@/components/session/practice/soal-text";
import { cn } from "@/lib/utils";
import type { WritingAnnotation } from "@/types/writing-practice";

interface ProblemPromptProps {
  text: string;
  annotations?: WritingAnnotation[];
  limitPlayback?: boolean;
  className?: string;
}

/**
 * Renders one line of `text`, sending it through the annotation player only
 * when that is the half carrying the audio span.
 */
function PromptText({
  text,
  annotations,
  limitPlayback,
  className,
}: {
  text: string;
  annotations?: WritingAnnotation[];
  limitPlayback?: boolean;
  className?: string;
}) {
  if (annotations && annotations.length > 0) {
    return (
      <TextWithAnnotations
        text={text}
        annotations={annotations}
        className={cn(SOAL_TEXT_CLASS, className)}
        limitPlayback={limitPlayback}
      />
    );
  }

  return (
    <HtmlWithMath
      html={text}
      className={cn(SOAL_TEXT_CLASS, className)}
    />
  );
}

/**
 * A soal's prompt: the instruction, and — when the payload carries one — the
 * passage it points at, set apart rather than run together with it.
 *
 * A conversation is laid out as a script, one row per turn with the speaker
 * named beside what they said, because that is the shape the learner has to
 * read it in to answer: who asked, who answered. Prose keeps its paragraphs.
 * Where there is no passage at all, this renders exactly what came before it.
 */
export function ProblemPrompt({
  text,
  annotations: allAnnotations,
  limitPlayback,
  className,
}: ProblemPromptProps) {
  const { images, rest: annotations } = splitImageAnnotations(allAnnotations);
  const prompt = (
    <PromptBody
      text={text}
      annotations={annotations}
      limitPlayback={limitPlayback}
      className={className}
    />
  );
  if (images.length === 0) return prompt;

  return (
    <div className="flex flex-col gap-4">
      {prompt}
      <AnnotationImages images={images} />
    </div>
  );
}

function PromptBody({
  text,
  annotations,
  limitPlayback,
  className,
}: ProblemPromptProps) {
  const { instruction, passage, dialogue, annotatedPart } =
    splitProblemPrompt(text);

  /*
   * Annotations are handed only to the half that actually carries the audio
   * span. A soal can arrive with an annotations array and no span in its text —
   * routing that through the player renders an empty one.
   */
  if (!passage) {
    return (
      <PromptText
        text={instruction}
        annotations={annotatedPart === "instruction" ? annotations : undefined}
        limitPlayback={limitPlayback}
        className={className}
      />
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {instruction ? (
        <PromptText
          text={instruction}
          annotations={annotatedPart === "instruction" ? annotations : undefined}
          limitPlayback={limitPlayback}
          className={className}
        />
      ) : null}

      <div
        className={cn(
          "rounded-lg border border-border bg-white p-4 dark:border-secondary dark:bg-secondary",
          /*
           * The reading sits a notch below the instruction rather than above
           * it: the instruction is one line the learner reads once, and this is
           * the body of text they come back to while answering.
           */
          "text-base leading-relaxed sm:text-[15px]",
        )}
      >
        {dialogue ? (
          <div className="flex flex-col gap-2.5">
            {dialogue.map((turn, index) => (
              <div
                key={`${turn.speaker}-${index}`}
                className="grid grid-cols-[auto_minmax(0,1fr)] items-baseline gap-x-3 gap-y-0.5 max-sm:grid-cols-1"
              >
                <span className="shrink-0 font-semibold text-primary dark:text-white">
                  {turn.speaker}
                </span>
                <HtmlWithMath
                  inline
                  html={turn.html}
                  className={cn(SOAL_TEXT_CLASS, "min-w-0 text-foreground dark:text-white")}
                />
              </div>
            ))}
          </div>
        ) : (
          <PromptText
            text={passage}
            annotations={annotatedPart === "passage" ? annotations : undefined}
            limitPlayback={limitPlayback}
            className="text-foreground dark:text-white"
          />
        )}
      </div>
    </div>
  );
}
