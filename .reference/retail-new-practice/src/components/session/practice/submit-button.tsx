"use client";

import { createContext, useContext, type ComponentProps } from "react";
import { LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const PracticeSubmittingContext = createContext(false);

/**
 * The soal has been answered, so the control that submits it has nothing left
 * to do and is dropped rather than shown dead.
 *
 * It is a context because the button doing the submitting belongs to whichever
 * v1 renderer the type uses, each holding its own `submitted` state — there is
 * no prop the session could thread down to all of them. Only the answering
 * control reads it: a Continue or "Lihat Hasil" is rendered outside the
 * provider, since after grading that is the one thing still worth pressing.
 */
export const PracticeSubmitHiddenContext = createContext(false);

/**
 * Disabled CTA on the practice wash: `bg-muted` + opacity vanished into the
 * light page. A solid gray fill, darker type, and an inset ring keep the
 * button readable without looking active.
 */
export const practiceCtaDisabledClassName =
  "disabled:cursor-not-allowed disabled:opacity-100 disabled:shadow-none disabled:bg-[#d4d4d4] disabled:text-[#404040] disabled:ring-1 disabled:ring-inset disabled:ring-[#b0b0b0] dark:disabled:bg-[#3f3f3f] dark:disabled:text-[#e5e5e5] dark:disabled:ring-[#5a5a5a]";

export function PracticeSubmitButton({
  loading,
  disabled,
  children,
  className,
  ...props
}: ComponentProps<typeof Button> & { loading?: boolean }) {
  const sessionSubmitting = useContext(PracticeSubmittingContext);
  const busy = loading ?? sessionSubmitting;
  const hidden = useContext(PracticeSubmitHiddenContext);

  if (hidden) return null;

  return (
    <Button
      {...props}
      disabled={disabled || busy}
      aria-busy={busy}
      className={cn(
        "h-12 w-full rounded-xl text-base font-medium shadow-[0px_3px_0px_0px_var(--primary-shadow)] sm:w-[367px]",
        className,
        practiceCtaDisabledClassName,
      )}
    >
      {busy && (
        <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
      )}
      {children}
    </Button>
  );
}
