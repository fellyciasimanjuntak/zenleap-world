import { cn } from "@/lib/utils";

export const practicePromptCardClassName =
  "rounded-xl border border-border bg-white p-4 shadow-[0px_3px_0px_0px_rgb(228,228,228)] dark:border-white/12 dark:bg-[#2a2a2a] dark:shadow-[0px_3px_0px_0px_#111]";

/**
 * Color/border only — transform is driven by GSAP. Do not transition
 * `transform` here or it fights the tween.
 */
export function choiceOptionMotionClassName() {
  return "transform-gpu will-change-transform transition-[background-color,border-color,box-shadow] duration-300 ease-out motion-reduce:transition-none";
}

/** Tint the option chip itself — not a see-through wash over the page. */
export const choiceHoverClassName =
  "hover:border-choice-selected hover:bg-[color-mix(in_srgb,var(--choice-selected)_8%,white)] dark:hover:border-[color-mix(in_srgb,var(--choice-selected)_55%,white)] dark:hover:bg-[color-mix(in_srgb,var(--choice-selected)_16%,#2a2a2a)]";

export const zenvokusChoiceIdleClassName =
  "border-border bg-white shadow-[0px_3px_0px_0px_rgb(228,228,228)] dark:border-white/12 dark:bg-[#2a2a2a] dark:shadow-[0px_3px_0px_0px_#111]";

export const zenvokusChoiceHoverClassName =
  "hover:border-[#0D7377] hover:bg-[color-mix(in_srgb,#0D7377_10%,white)] dark:hover:border-[#33999D] dark:hover:bg-[color-mix(in_srgb,#0D7377_22%,#2a2a2a)]";

export const zenvokusChoiceSelectedClassName =
  "border-[#0D7377] bg-[color-mix(in_srgb,#0D7377_10%,white)] dark:border-[#33999D] dark:bg-[color-mix(in_srgb,#0D7377_22%,#2a2a2a)]";

export function choiceOptionSurfaceClassName({
  selected = false,
  zenvokus = false,
}: {
  selected?: boolean;
  zenvokus?: boolean;
} = {}) {
  if (zenvokus) {
    return selected
      ? zenvokusChoiceSelectedClassName
      : cn(zenvokusChoiceIdleClassName, zenvokusChoiceHoverClassName);
  }

  return selected
    ? "border-choice-selected bg-[color-mix(in_srgb,var(--choice-selected)_8%,white)] dark:border-[color-mix(in_srgb,var(--choice-selected)_55%,white)] dark:bg-[color-mix(in_srgb,var(--choice-selected)_16%,#2a2a2a)]"
    : cn(
        "border-border bg-white shadow-[0px_3px_0px_0px_rgb(228,228,228)] dark:border-white/12 dark:bg-[#2a2a2a] dark:shadow-[0px_3px_0px_0px_#111]",
        choiceHoverClassName,
      );
}

/**
 * Same 3px lip the option row already uses — just a smaller disc, no gradient.
 */
export function choiceLetterClassName({
  selected = false,
  correct,
  zenvokus = false,
}: {
  selected?: boolean;
  correct?: boolean | null;
  zenvokus?: boolean;
} = {}) {
  return cn(
    "flex size-8 shrink-0 items-center justify-center rounded-full border text-base font-semibold transition-[border-color,background-color,box-shadow,color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
    correct === true &&
      "border-success bg-success text-white shadow-[0_2px_0_0_color-mix(in_srgb,var(--success)_55%,black)]",
    correct === false &&
      "border-destructive bg-destructive text-white shadow-[0_2px_0_0_color-mix(in_srgb,var(--destructive)_55%,black)]",
    correct == null &&
      selected &&
      (zenvokus
        ? "border-[#0D7377] bg-[#0D7377] text-white shadow-[0_2px_0_0_#094E51] dark:border-[#33999D] dark:bg-[#0D7377] dark:shadow-[0_2px_0_0_#094E51]"
        : "border-choice-selected bg-choice-selected text-primary-foreground shadow-[0_2px_0_0_var(--choice-selected-shadow)]"),
    correct == null &&
      !selected &&
      (zenvokus
        ? "border-black/8 bg-white text-foreground shadow-[0_2px_0_0_#e4e4e4] group-hover:border-[#0D7377] group-hover:bg-[#0D7377] group-hover:text-white dark:border-white/12 dark:bg-[#333] dark:text-white dark:shadow-[0_2px_0_0_#111] dark:group-hover:border-[#33999D] dark:group-hover:bg-[#0D7377] dark:group-hover:shadow-[0_2px_0_0_#094E51]"
        : "border-black/8 bg-white text-foreground shadow-[0_2px_0_0_#e4e4e4] group-hover:border-choice-selected group-hover:bg-choice-selected group-hover:text-primary-foreground group-hover:shadow-[0_2px_0_0_var(--choice-selected-shadow)] dark:border-white/12 dark:bg-[#333] dark:text-white dark:shadow-[0_2px_0_0_#111] dark:group-hover:border-[color-mix(in_srgb,var(--choice-selected)_55%,white)] dark:group-hover:bg-choice-selected dark:group-hover:text-primary-foreground dark:group-hover:shadow-[0_2px_0_0_var(--choice-selected-shadow)]"),
  );
}
