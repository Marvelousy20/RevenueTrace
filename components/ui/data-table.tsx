"use client";

import { useMemo, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface Column<T> {
  id: string;
  header: string;
  align?: "left" | "right";
  sortValue?: (row: T) => string | number;
  cell: (row: T) => ReactNode;
}

export function DataTable<T>({
  rows,
  columns,
  getRowId,
  caption,
  pageSize = 8,
  toolbar,
}: {
  rows: T[];
  columns: Column<T>[];
  getRowId: (row: T) => string;
  caption: string;
  pageSize?: number;
  toolbar?: ReactNode;
}) {
  const [sortId, setSortId] = useState<string | null>(null);
  const [direction, setDirection] = useState<"asc" | "desc">("asc");
  const [page, setPage] = useState(0);

  const sorted = useMemo(() => {
    const column = columns.find((item) => item.id === sortId);
    if (!column?.sortValue) return rows;
    const copy = [...rows];
    copy.sort((left, right) => {
      const a = column.sortValue?.(left);
      const b = column.sortValue?.(right);
      if (typeof a === "number" && typeof b === "number") return direction === "asc" ? a - b : b - a;
      return direction === "asc"
        ? String(a).localeCompare(String(b))
        : String(b).localeCompare(String(a));
    });
    return copy;
  }, [columns, direction, rows, sortId]);

  const pageCount = Math.max(1, Math.ceil(sorted.length / pageSize));
  const safePage = Math.min(page, pageCount - 1);
  const visible = sorted.slice(safePage * pageSize, safePage * pageSize + pageSize);
  const start = sorted.length === 0 ? 0 : safePage * pageSize + 1;
  const end = Math.min(sorted.length, safePage * pageSize + pageSize);

  function toggleSort(id: string) {
    const column = columns.find((item) => item.id === id);
    if (!column?.sortValue) return;
    setPage(0);
    if (sortId !== id) {
      setSortId(id);
      setDirection("asc");
      return;
    }
    setDirection((current) => (current === "asc" ? "desc" : "asc"));
  }

  return (
    <div className="min-w-0">
      {toolbar}
      <p className="mb-2 text-sm text-secondary md:hidden">Swipe sideways to see every column.</p>
      <div className="max-w-full overflow-x-auto rounded-[16px] border border-line bg-elevated" tabIndex={0} role="region" aria-label={caption}>
        <table className="w-full min-w-[720px] border-collapse text-left text-sm">
          <caption className="sr-only">{caption}</caption>
          <thead className="sticky top-0 bg-muted text-ink">
            <tr>
              {columns.map((column) => {
                const active = sortId === column.id;
                const ariaSort = !column.sortValue ? undefined : active ? (direction === "asc" ? "ascending" : "descending") : "none";
                return (
                  <th key={column.id} scope="col" aria-sort={ariaSort} className={cn("border-b border-line px-3 py-2 font-semibold", column.align === "right" && "text-right")}>
                    {column.sortValue ? (
                      <button
                        type="button"
                        onClick={() => toggleSort(column.id)}
                        className={cn("inline-flex min-h-11 items-center gap-1 rounded-lg px-1 font-semibold", column.align === "right" && "ml-auto")}
                      >
                        {column.header}
                        <span className="font-mono text-xs text-secondary" aria-hidden="true">
                          {active ? (direction === "asc" ? "↑" : "↓") : "↕"}
                        </span>
                      </button>
                    ) : (
                      column.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {visible.map((row) => (
              <tr key={getRowId(row)} className="border-b border-line last:border-b-0">
                {columns.map((column) => (
                  <td key={column.id} className={cn("px-3 py-3 align-top text-ink", column.align === "right" && "text-right")}>
                    {column.cell(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-3 flex items-center justify-between gap-3 text-sm text-secondary">
        <p>
          Showing {start}–{end} of {sorted.length}
        </p>
        <div className="flex gap-2">
          <button type="button" className="min-h-11 rounded-xl border border-line bg-surface px-3 font-semibold text-ink disabled:opacity-50" onClick={() => setPage((current) => Math.max(0, Math.min(current, pageCount - 1) - 1))} disabled={safePage === 0}>
            Previous
          </button>
          <button type="button" className="min-h-11 rounded-xl border border-line bg-surface px-3 font-semibold text-ink disabled:opacity-50" onClick={() => setPage((current) => Math.min(pageCount - 1, Math.min(current, pageCount - 1) + 1))} disabled={safePage >= pageCount - 1}>
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
