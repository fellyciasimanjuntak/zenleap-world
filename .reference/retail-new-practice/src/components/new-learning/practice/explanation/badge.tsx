import { cn } from "@/lib/utils";

const BADGE = {
  yours: {
    label: "Jawabanmu",
    className:
      "border-[#7dd3fc] text-[#0c4a6e] bg-linear-to-b from-[#7dd3fc] to-[#38bdf8] shadow-[0_2px_0_0_#0284c7,inset_0_1px_0_rgb(255_255_255/0.65)]",
  },
  correct: {
    label: "Benar",
    className:
      "border-[#6ee7b7] text-[#064e3b] bg-linear-to-b from-[#6ee7b7] to-[#34d399] shadow-[0_2px_0_0_#059669,inset_0_1px_0_rgb(255_255_255/0.65)]",
  },
  wrong: {
    label: "Salah",
    className:
      "border-[#fda4af] text-[#4c0519] bg-linear-to-b from-[#fda4af] to-[#fb7185] shadow-[0_2px_0_0_#e11d48,inset_0_1px_0_rgb(255_255_255/0.55)]",
  },
} as const;

export function AnswerBadge({ kind }: { kind: keyof typeof BADGE }) {
  const badge = BADGE[kind];

  return (
    <span
      className={cn(
        "relative inline-flex h-5 w-full shrink-0 items-center justify-center overflow-hidden rounded-full border px-2 text-center text-[11px] font-semibold tracking-wide whitespace-nowrap sm:w-auto",
        "before:pointer-events-none before:absolute before:inset-x-0 before:top-0 before:h-1/2 before:bg-linear-to-b before:from-white/50 before:to-transparent",
        badge.className,
      )}
    >
      <span className="relative z-10">{badge.label}</span>
    </span>
  );
}

/** Status chips on a reviewed choice: yours, the key, or a miss. */
export function AnswerStatusBadges({
  yours = false,
  correct = false,
}: {
  yours?: boolean;
  correct?: boolean;
}) {
  if (!yours && !correct) return null;

  return (
    <div className="flex shrink-0 flex-col gap-1 text-center sm:flex-row sm:items-center">
      {yours ? <AnswerBadge kind="yours" /> : null}
      {correct ? <AnswerBadge kind="correct" /> : null}
      {yours && !correct ? <AnswerBadge kind="wrong" /> : null}
    </div>
  );
}
