"use client";

import { useRef, type KeyboardEvent } from "react";
import { cn } from "@/lib/cn";

export interface ProcessStage {
  id: string;
  index: string;
  title: string;
}

export function ProcessFlow({
  stages,
  activeId,
  onChange,
  labelledBy,
}: {
  stages: readonly ProcessStage[];
  activeId: string;
  onChange: (id: string) => void;
  labelledBy?: string;
}) {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);

  function onKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const last = stages.length - 1;
    let next = index;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") next = index === last ? 0 : index + 1;
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = index === 0 ? last : index - 1;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = last;
    else return;
    event.preventDefault();
    onChange(stages[next].id);
    refs.current[next]?.focus();
  }

  return (
    <div role="tablist" aria-orientation="horizontal" aria-labelledby={labelledBy} className="grid gap-2 md:grid-cols-5">
      {stages.map((stage, index) => {
        const selected = stage.id === activeId;
        return (
          <button
            key={stage.id}
            ref={(node) => {
              refs.current[index] = node;
            }}
            type="button"
            role="tab"
            id={`tab-${stage.id}`}
            aria-selected={selected}
            aria-controls={`panel-${stage.id}`}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(stage.id)}
            onKeyDown={(event) => onKey(event, index)}
            className={cn(
              "min-h-16 rounded-xl border px-3 py-2 text-left transition-colors duration-200",
              selected ? "border-primary bg-indigo-soft" : "border-line bg-surface hover:bg-muted",
            )}
          >
            <span className="font-mono text-xs text-secondary">{stage.index}</span>
            <span className="mt-0.5 block text-sm font-semibold leading-5 text-ink">{stage.title}</span>
          </button>
        );
      })}
    </div>
  );
}
