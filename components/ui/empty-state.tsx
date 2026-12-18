import type { ReactNode } from "react";

export function EmptyState({
  title,
  body,
  action,
  icon,
}: {
  title: string;
  body?: string;
  action?: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <div className="rounded-[14px] border border-dashed border-line bg-surface px-5 py-7">
      {icon ? <div className="mb-3 text-primary">{icon}</div> : null}
      <p className="max-w-xl text-[15px] font-semibold leading-6 text-ink">{title}</p>
      {body ? <p className="mt-1 max-w-xl text-sm leading-6 text-secondary">{body}</p> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
