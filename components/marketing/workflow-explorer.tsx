"use client";

import { useState } from "react";
import { ProcessFlow } from "@/components/marketing/process-flow";
import { workflowStages } from "@/lib/content/site";

export function WorkflowExplorer() {
  const [activeId, setActiveId] = useState<string>(workflowStages[0].id);
  const active = workflowStages.find((stage) => stage.id === activeId) ?? workflowStages[0];

  return (
    <div>
      <ProcessFlow stages={workflowStages} activeId={active.id} onChange={setActiveId} labelledBy="workflow-heading" />
      <div
        role="tabpanel"
        id={`panel-${active.id}`}
        aria-labelledby={`tab-${active.id}`}
        className="mt-4 grid gap-6 rounded-[14px] border border-line bg-surface p-5 md:grid-cols-[1.1fr_0.9fr] md:p-6"
      >
        <div>
          <p className="font-mono text-sm text-secondary">{active.index}</p>
          <h3 className="mt-1 font-display text-2xl font-semibold tracking-[-0.02em]">{active.title}</h3>
          <p className="mt-3 text-[15px] leading-7 text-secondary">{active.body}</p>
        </div>
        <StageSketch id={active.id} points={active.points} />
      </div>
    </div>
  );
}

function StageSketch({ id, points }: { id: string; points: readonly string[] }) {
  return (
    <div className="rounded-xl border border-line bg-canvas p-4">
      <p className="text-sm font-semibold text-ink">What this stage holds</p>
      <ul className="mt-3 space-y-2">
        {points.map((point) => (
          <li key={point} className="flex gap-2 text-sm leading-6 text-ink">
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />
            <span>{point}</span>
          </li>
        ))}
      </ul>
      <Sketch id={id} />
    </div>
  );
}

function Sketch({ id }: { id: string }) {
  if (id === "match") {
    return (
      <div className="mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-2 text-xs">
        <span className="rounded-lg border border-line bg-surface px-2 py-2">Invoice remainder</span>
        <span className="font-mono text-secondary">→</span>
        <span className="rounded-lg border border-teal/30 bg-teal-soft px-2 py-2">Applied amount</span>
      </div>
    );
  }
  if (id === "investigate") {
    return (
      <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
        <span className="rounded-lg bg-danger-soft px-2 py-2 text-danger">Confirmed outstanding</span>
        <span className="rounded-lg bg-indigo-soft px-2 py-2 text-primary">Unallocated receipt</span>
        <span className="rounded-lg bg-warning-soft px-2 py-2 text-warning">Approved adjustment</span>
        <span className="rounded-lg bg-muted px-2 py-2 text-ink">Unresolved difference</span>
      </div>
    );
  }
  if (id === "recover") {
    return (
      <ol className="mt-4 space-y-1 text-xs text-secondary">
        <li>1. Confirmed balance</li>
        <li>2. Draft statement</li>
        <li>3. Human review</li>
        <li>4. Stop if the balance is disputed</li>
      </ol>
    );
  }
  return null;
}
