"use client";

import type { ReactNode } from "react";
import CountUp from "@/components/ui/nunber-up";
import { useIsDefaultZenleapBranding } from "@/lib/theme/use-resolved-brand-theme";
import { cn } from "@/lib/utils";

const RESULT_COUNT_DURATION = 1.2;

function XpSparkIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      className="size-4 shrink-0 text-brand sm:size-5"
      aria-hidden="true"
    >
      <path
        d="M10.5714 2.85742L13.4267 10.5736L21.1429 13.4289L13.4267 16.2841L10.5714 24.0003L7.71618 16.2841L0 13.4289L7.71618 10.5736L10.5714 2.85742Z"
        fill="currentColor"
      />
      <path
        d="M19.1423 0L20.4542 3.54527L23.9994 4.85714L20.4542 6.16901L19.1423 9.71429L17.8304 6.16901L14.2852 4.85714L17.8304 3.54527L19.1423 0Z"
        fill="currentColor"
      />
    </svg>
  );
}

function ResultStatCard({
  wash,
  label,
  children,
}: {
  wash: "brand" | "primary";
  label: string;
  children: ReactNode;
}) {
  const isZenleap = useIsDefaultZenleapBranding();

  return (
    <div
      className={cn(
        "min-w-0 flex-1 rounded-xl",
        !isZenleap &&
          (wash === "brand"
            ? "shadow-[0_2px_0_0_color-mix(in_srgb,var(--brand)_55%,#c9a012)] dark:shadow-none"
            : "shadow-[0_2px_0_0_var(--primary-shadow)] dark:shadow-none"),
      )}
    >
      <div
        className={cn(
          "relative flex h-24 flex-col items-center justify-between overflow-hidden rounded-xl border px-3 py-2.5 sm:h-28 sm:py-3 md:h-32 md:px-4",
          isZenleap
            ? cn(
                "bg-white dark:bg-background",
                wash === "brand" ? "border-brand/25" : "border-primary/25",
              )
            : wash === "brand"
              ? "border-brand/80 bg-[linear-gradient(180deg,color-mix(in_srgb,var(--brand)_28%,white)_0%,color-mix(in_srgb,var(--brand)_62%,white)_100%)] dark:border-brand/25 dark:bg-none dark:bg-background"
              : "border-primary/50 bg-[linear-gradient(180deg,color-mix(in_srgb,var(--primary)_14%,white)_0%,color-mix(in_srgb,var(--primary)_32%,white)_100%)] dark:border-primary/25 dark:bg-none dark:bg-background",
        )}
      >
        <div
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-linear-to-b from-white/40 to-transparent dark:hidden",
            isZenleap && "hidden",
          )}
        />
        <div
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-0",
            !isZenleap && "hidden dark:block",
            wash === "brand"
              ? "bg-[linear-gradient(to_top,color-mix(in_srgb,var(--brand)_28%,transparent)_0%,transparent_65%)]"
              : "bg-[linear-gradient(to_top,color-mix(in_srgb,var(--primary-gradient-from)_28%,transparent)_0%,transparent_65%)]",
          )}
        />
        <div className="relative flex w-full flex-1 items-center justify-center">
          <div className="flex items-center gap-1.5 leading-none">{children}</div>
        </div>
        <span
          className={cn(
            "relative text-sm font-medium whitespace-nowrap",
            isZenleap
              ? "text-muted-foreground"
              : "text-neutral-800 dark:text-muted-foreground",
          )}
        >
          {label}
        </span>
      </div>
    </div>
  );
}

export function ResultStatCards({
  xp,
  accuracy,
  started = true,
}: {
  xp: number;
  accuracy: number;
  /** Hold both counters at zero until the learner is looking at the result. */
  started?: boolean;
}) {
  return (
    <div className="flex w-full items-stretch gap-3">
      <ResultStatCard wash="brand" label="Total XP">
        <CountUp
          to={xp}
          startWhen={started}
          duration={RESULT_COUNT_DURATION}
          className="text-2xl font-bold leading-none sm:text-3xl md:text-4xl"
        />
        <XpSparkIcon />
      </ResultStatCard>
      <ResultStatCard wash="primary" label="Accuracy">
        <CountUp
          to={accuracy}
          startWhen={started}
          duration={RESULT_COUNT_DURATION}
          className="text-2xl font-bold leading-none sm:text-3xl md:text-4xl"
        />
      </ResultStatCard>
    </div>
  );
}
