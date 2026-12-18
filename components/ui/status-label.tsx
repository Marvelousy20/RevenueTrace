import { cn } from "@/lib/cn";

const tones = {
  matched: "bg-teal-soft text-teal",
  outstanding: "bg-danger-soft text-danger",
  unallocated: "bg-indigo-soft text-primary",
  adjustment: "bg-warning-soft text-warning",
  unresolved: "bg-muted text-ink",
  review: "bg-warning-soft text-warning",
  disputed: "bg-danger-soft text-danger",
  duplicate: "bg-muted text-secondary",
  unknown: "bg-muted text-secondary",
  neutral: "border border-line bg-canvas text-ink",
};

export type StatusTone = keyof typeof tones;

export function StatusLabel({ tone, children }: { tone: StatusTone; children: string }) {
  return (
    <span className={cn("inline-flex min-h-6 items-center rounded-md px-2 py-0.5 text-xs font-semibold", tones[tone])}>
      {children}
    </span>
  );
}
