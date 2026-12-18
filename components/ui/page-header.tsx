import type { ReactNode } from "react";

export function PageHeader({
  title,
  lede,
  action,
}: {
  title: string;
  lede: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold tracking-[-0.02em] text-ink">{title}</h1>
        <p className="mt-1 max-w-2xl text-[15px] leading-6 text-secondary">{lede}</p>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

export function Notice({ children, tone = "info" }: { children: ReactNode; tone?: "info" | "warning" }) {
  const styles =
    tone === "warning"
      ? "border-warning bg-warning-soft text-ink"
      : "border-primary bg-indigo-soft text-ink";
  return <p className={`border-l-2 px-3 py-2 text-sm leading-6 ${styles}`}>{children}</p>;
}
