"use client";

import { useEffect, useState } from "react";
import { useWorkspace } from "@/components/workspace/workspace-app";
import { PageHeader } from "@/components/ui/page-header";
import type { AiAssistResponse, AiTask } from "@/lib/ai/schema";

const tasks: Array<{ id: AiTask; label: string; body: string }> = [
  { id: "summary", label: "Position summary", body: "Summarise the calculated sample position." },
  { id: "match", label: "Match recommendations", body: "Review likely payment relationships." },
  { id: "discrepancy", label: "Discrepancy review", body: "Explain unmatched amounts and differences." },
  { id: "leakage", label: "Leakage signals", body: "Surface collections that still need attention." },
  { id: "recovery", label: "Recovery priorities", body: "Recommend follow-up only after balances are verified." },
];

export function InsightsView({
  scope = "guest",
  taskIds,
}: {
  scope?: "demo" | "guest";
  taskIds?: AiTask[];
}) {
  const { state } = useWorkspace();
  const [ai, setAi] = useState<AiAssistResponse | null>(null);
  const [aiMode, setAiMode] = useState("Checking analysis mode…");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const visibleTasks = taskIds ? tasks.filter((task) => taskIds.includes(task.id)) : tasks;

  useEffect(() => {
    fetch("/api/ai/status")
      .then((response) => response.json())
      .then((body: { label?: string }) => setAiMode(body.label || "Rule-based fallback is active."))
      .catch(() => setAiMode("Rule-based fallback is active because analysis status could not be loaded."));
  }, []);

  async function ask(task: AiTask) {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/ai/assist", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          scope,
          task,
          allocations: state.allocations,
          adjustments: state.adjustments,
          invoiceDecisions: state.invoiceDecisions,
          paymentDecisions: state.paymentDecisions,
        }),
      });
      const body = (await response.json()) as { ok?: boolean; result?: AiAssistResponse; error?: string };
      if (!response.ok || !body.result) {
        setError(body.error || "The analysis could not be completed.");
        return;
      }
      setAi(body.result);
    } catch {
      setError("The analysis service could not be reached.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="AI insights"
        lede="Analysis uses the labelled Northline Trading sample records. Monetary values stay calculated from those records. A live model is used only when server credentials are configured."
      />
      <p className="text-sm leading-6 text-secondary">{aiMode}</p>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {visibleTasks.map((task) => (
          <article key={task.id} className="rounded-[14px] border border-line bg-surface p-4">
            <h2 className="text-base font-semibold">{task.label}</h2>
            <p className="mt-2 text-sm leading-6 text-secondary">{task.body}</p>
            <button
              type="button"
              disabled={busy}
              className="mt-3 min-h-11 rounded-xl bg-primary px-4 text-sm font-semibold text-on-primary disabled:opacity-60"
              onClick={() => ask(task.id)}
            >
              {busy ? "Analysing…" : "Generate insight"}
            </button>
          </article>
        ))}
      </div>
      {error ? (
        <p role="alert" className="mt-4 text-sm text-danger">
          {error}
        </p>
      ) : null}
      {ai ? (
        <section className="mt-6 rounded-[14px] border border-line bg-surface p-4" aria-live="polite">
          <p className="text-xs font-semibold uppercase tracking-wide text-secondary">
            {ai.source === "live-ai" ? "Live AI result" : "Rule-based fallback"}
          </p>
          <h2 className="mt-2 text-lg font-semibold">{ai.title}</h2>
          <p className="mt-2 text-sm leading-6">{ai.summary}</p>
          <InsightList title="Findings" items={ai.findings} />
          <InsightList title="Recommendations" items={ai.recommendations} />
          <InsightList title="Limitations" items={ai.limitations} />
        </section>
      ) : null}
    </div>
  );
}

function InsightList({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <div className="mt-4">
      <h3 className="text-sm font-semibold">{title}</h3>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-secondary">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}
