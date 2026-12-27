"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { CurrencyAmount } from "@/components/ui/currency-amount";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusLabel } from "@/components/ui/status-label";
import type { AiAssistResponse, AiTask } from "@/lib/ai/schema";
import { SAMPLE_LABEL } from "@/lib/demo/sample";
import { getDemoState, getServerDemoState, setDemoState, subscribeDemo } from "@/lib/demo/browser-store";
import { applyWorkspaceAction, initialDemoState, pendingSuggestions, withActivity, type DemoState } from "@/lib/demo/store";
import { buildWorkspaceCsv, downloadText } from "@/lib/domain/csv";
import { runReconciliation, type MatchSuggestion } from "@/lib/domain/matching";
import { dashboardMetrics, revenueTrends } from "@/lib/domain/metrics";
import { invoiceRemaining, paymentRemaining } from "@/lib/domain/reconciliation";
import { formatMoney } from "@/lib/domain/money";
import { newId } from "@/lib/domain/validation";

const tabs = [
  { id: "dashboard", label: "Dashboard" },
  { id: "records", label: "Records" },
  { id: "matching", label: "Matching" },
  { id: "discrepancies", label: "Discrepancies" },
] as const;

type TabId = (typeof tabs)[number]["id"];

export function DemoApp() {
  const state = useSyncExternalStore(subscribeDemo, getDemoState, getServerDemoState);
  const [tab, setTab] = useState<TabId>("dashboard");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [ai, setAi] = useState<AiAssistResponse | null>(null);
  const [aiMode, setAiMode] = useState("Checking analysis mode…");
  const locale = "en-GB";
  const currency = "USD";

  useEffect(() => {
    fetch("/api/ai/status")
      .then((response) => response.json())
      .then((body: { label?: string }) => setAiMode(body.label || "Rule-based fallback is active."))
      .catch(() => setAiMode("Rule-based fallback is active because analysis status could not be loaded."));
  }, []);

  const metrics = useMemo(() => dashboardMetrics(state.workspace, currency), [state.workspace]);
  const trends = useMemo(() => revenueTrends(state.workspace, currency), [state.workspace]);
  const suggestions = pendingSuggestions(state);

  function update(next: DemoState) {
    setError("");
    setDemoState(next);
  }

  function runEngine() {
    setBusy(true);
    try {
      const run = runReconciliation(state.workspace);
      update(
        withActivity(
          { ...state, run, rejected: [] },
          `Reconciliation engine ran and produced ${run.suggestions.length} suggested match${run.suggestions.length === 1 ? "" : "es"}.`,
        ),
      );
    } catch {
      setError("The reconciliation engine could not finish. Reset the demo and try again.");
    } finally {
      setBusy(false);
    }
  }

  function approve(suggestion: MatchSuggestion) {
    const now = new Date().toISOString();
    const allocations = suggestion.invoiceIds.flatMap((invoiceId, index) => {
      const invoice = state.workspace.invoices.find((item) => item.id === invoiceId);
      const paymentId = suggestion.paymentIds[0];
      if (!invoice || !paymentId) return [];
      const invoiceRemain = invoiceRemaining(invoice, state.workspace.allocations, state.workspace.adjustments).remaining;
      const payment = state.workspace.payments.find((item) => item.id === paymentId);
      if (!payment) return [];
      const paymentRemain = paymentRemaining(payment, state.workspace.allocations).remaining;
      const amountMinor =
        suggestion.kind === "combined"
          ? invoiceRemain
          : index === 0
            ? Math.min(suggestion.amountMinor, invoiceRemain, paymentRemain)
            : 0;
      if (amountMinor <= 0) return [];
      return [
        {
          id: newId(),
          invoiceId,
          paymentId,
          amountMinor,
          currency: suggestion.currency,
          decision: "manual" as const,
          decidedAt: now,
        },
      ];
    });
    if (!allocations.length) {
      setError("That suggestion can no longer be allocated against the remaining balances.");
      return;
    }
    update(applyWorkspaceAction(state, { type: "allocate", allocations }, `Approved ${suggestion.kind} match for ${suggestion.paymentIds.join(", ")}.`));
  }

  function reject(suggestion: MatchSuggestion) {
    update(withActivity({ ...state, rejected: [...state.rejected, suggestion.id] }, `Rejected suggestion ${suggestion.id}.`));
  }

  function markDuplicate(paymentId: string, duplicateOf: string) {
    update(
      applyWorkspaceAction(
        state,
        {
          type: "classify-payment",
          decision: {
            paymentId,
            classification: "duplicate",
            reason: `Marked as a duplicate of ${duplicateOf} in the sample demo.`,
            decidedAt: new Date().toISOString(),
          },
        },
        `Marked payment ${paymentId} as a duplicate.`,
      ),
    );
  }

  function addAdjustment(invoiceId: string) {
    const invoice = state.workspace.invoices.find((item) => item.id === invoiceId);
    if (!invoice) return;
    const remaining = invoiceRemaining(invoice, state.workspace.allocations, state.workspace.adjustments).remaining;
    if (remaining <= 0) {
      setError("There is no remaining balance to adjust.");
      return;
    }
    const amountMinor = Math.min(remaining, 5_000);
    update(
      applyWorkspaceAction(
        state,
        {
          type: "add-adjustment",
          adjustment: {
            id: newId(),
            invoiceId,
            amountMinor,
            currency,
            reason: "Documented sample adjustment recorded in the demo.",
            date: invoice.date,
            createdAt: new Date().toISOString(),
          },
        },
        `Recorded a documented adjustment on ${invoice.reference}.`,
      ),
    );
  }

  function resolveInvoice(invoiceId: string, classification: "review" | "unresolved" | "confirmed_outstanding") {
    update(
      applyWorkspaceAction(
        state,
        {
          type: "classify-invoice",
          decision: {
            invoiceId,
            classification,
            reason:
              classification === "confirmed_outstanding"
                ? "A person confirmed this remaining balance in the sample demo."
                : "Held for review. This is not confirmed debt.",
            decidedAt: new Date().toISOString(),
          },
        },
        `Classified invoice ${invoiceId} as ${classification.replaceAll("_", " ")}.`,
      ),
    );
  }

  function allocatePartial(invoiceId: string, paymentId: string) {
    const invoice = state.workspace.invoices.find((item) => item.id === invoiceId);
    const payment = state.workspace.payments.find((item) => item.id === paymentId);
    if (!invoice || !payment) return;
    const amountMinor = Math.min(
      invoiceRemaining(invoice, state.workspace.allocations, state.workspace.adjustments).remaining,
      paymentRemaining(payment, state.workspace.allocations).remaining,
    );
    if (amountMinor <= 0) {
      setError("There is no remaining amount to allocate.");
      return;
    }
    update(
      applyWorkspaceAction(
        state,
        {
          type: "allocate",
          allocations: [
            {
              id: newId(),
              invoiceId,
              paymentId,
              amountMinor,
              currency,
              decision: "manual",
              decidedAt: new Date().toISOString(),
            },
          ],
        },
        `Allocated a partial payment from ${payment.reference} to ${invoice.reference}.`,
      ),
    );
  }

  function exportCsv() {
    const csv = buildWorkspaceCsv(state.workspace, new Date().toISOString());
    downloadText("reconvvia-sample-reconciliation.csv", csv);
    update(withActivity(state, "Exported sample reconciliation results as CSV."));
  }

  function resetDemo() {
    update(initialDemoState());
    setAi(null);
    setTab("dashboard");
  }

  async function askAi(task: AiTask) {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/ai/assist", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          task,
          currency,
          invoices: state.workspace.invoices.map((invoice) => ({
            id: invoice.id,
            reference: invoice.reference,
            customer: invoice.customer,
            amountMinor: invoice.amountMinor,
            remainingMinor: invoiceRemaining(invoice, state.workspace.allocations, state.workspace.adjustments).remaining,
            date: invoice.date,
          })),
          payments: state.workspace.payments.map((payment) => ({
            id: payment.id,
            reference: payment.reference,
            payer: payment.payer,
            amountMinor: payment.amountMinor,
            remainingMinor: paymentRemaining(payment, state.workspace.allocations).remaining,
            date: payment.date,
          })),
          metrics: {
            totalInvoicedMinor: metrics.totalInvoicedMinor,
            paymentsReceivedMinor: metrics.paymentsReceivedMinor,
            outstandingMinor: metrics.outstandingMinor,
            unallocatedMinor: metrics.unallocatedMinor,
            reconciliationRate: metrics.reconciliationRate,
            discrepancyCount: metrics.discrepancyCount,
          },
        }),
      });
      const body = (await response.json()) as { ok?: boolean; result?: AiAssistResponse; error?: string };
      if (!response.ok || !body.result) {
        setError(body.error || "The analysis could not be completed.");
        return;
      }
      setAi(body.result);
      update(withActivity(state, `${body.result.source === "live-ai" ? "Live AI" : "Rule-based"} analysis: ${body.result.title}.`));
    } catch {
      setError("The analysis service could not be reached.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="rounded-[14px] border border-warning/30 bg-warning-soft px-4 py-3 text-sm text-ink">
        <strong>{SAMPLE_LABEL}.</strong> Northline Trading is a fictional sample business. These figures are calculated from the sample records in this demo.
      </div>

      <div className="flex flex-wrap gap-2">
        <button type="button" className="min-h-11 rounded-xl bg-primary px-4 text-sm font-semibold text-white disabled:opacity-60" onClick={runEngine} disabled={busy}>
          {busy ? "Working…" : "Run reconciliation"}
        </button>
        <button type="button" className="min-h-11 rounded-xl border border-line bg-surface px-4 text-sm font-semibold" onClick={exportCsv}>
          Export CSV
        </button>
        <button type="button" className="min-h-11 rounded-xl border border-line bg-surface px-4 text-sm font-semibold" onClick={resetDemo}>
          Reset demo
        </button>
      </div>

      {error ? (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      ) : null}

      <div role="tablist" aria-label="Demo sections" className="flex gap-2 overflow-x-auto">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            className={`min-h-11 shrink-0 rounded-xl px-3 text-sm font-semibold ${tab === item.id ? "bg-indigo-soft text-ink" : "text-secondary"}`}
            onClick={() => setTab(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === "dashboard" ? (
        <DashboardPanel metrics={metrics} trends={trends} activity={state.activity} locale={locale} />
      ) : null}
      {tab === "records" ? <RecordsPanel state={state} locale={locale} /> : null}
      {tab === "matching" ? (
        <MatchingPanel
          state={state}
          suggestions={suggestions}
          locale={locale}
          onApprove={approve}
          onReject={reject}
          onPartial={allocatePartial}
          onDuplicate={markDuplicate}
        />
      ) : null}
      {tab === "discrepancies" ? <DiscrepancyPanel state={state} locale={locale} onResolve={resolveInvoice} onAdjust={addAdjustment} /> : null}

      <section className="rounded-[14px] border border-line bg-surface p-4">
        <h2 className="text-base font-semibold">AI-assisted analysis</h2>
        <p className="mt-2 text-sm leading-6 text-secondary">{aiMode}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {(
            [
              ["match", "Review matches"],
              ["discrepancy", "Explain discrepancies"],
              ["leakage", "Leakage analysis"],
              ["recovery", "Recovery recommendations"],
              ["summary", "Report summary"],
            ] as const
          ).map(([task, label]) => (
            <button
              key={task}
              type="button"
              className="min-h-11 rounded-xl border border-line px-3 text-sm font-semibold"
              onClick={() => askAi(task)}
              disabled={busy}
            >
              {label}
            </button>
          ))}
        </div>
        {ai ? (
          <div className="mt-4 space-y-2 text-sm leading-6">
            <StatusLabel tone={ai.source === "live-ai" ? "matched" : "review"}>
              {ai.source === "live-ai" ? "Live AI result" : "Rule-based fallback"}
            </StatusLabel>
            <h3 className="font-semibold">{ai.title}</h3>
            <p className="text-secondary">{ai.summary}</p>
            <ul className="list-disc pl-5 text-secondary">
              {ai.findings.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <ul className="list-disc pl-5">
              {ai.recommendations.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <p className="text-secondary">{ai.limitations.join(" ")}</p>
          </div>
        ) : (
          <p className="mt-3 text-sm text-secondary">Run an analysis to see match, discrepancy, leakage or recovery notes. Amounts stay calculated from the sample records.</p>
        )}
      </section>
    </div>
  );
}

function DashboardPanel({
  metrics,
  trends,
  activity,
  locale,
}: {
  metrics: ReturnType<typeof dashboardMetrics>;
  trends: ReturnType<typeof revenueTrends>;
  activity: DemoState["activity"];
  locale: string;
}) {
  const cards = [
    ["Total invoiced revenue", metrics.totalInvoicedMinor],
    ["Total payments received", metrics.paymentsReceivedMinor],
    ["Outstanding revenue", metrics.outstandingMinor],
    ["Unallocated payments", metrics.unallocatedMinor],
  ] as const;
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(([label, amount]) => (
          <article key={label} className="rounded-[14px] border border-line bg-surface p-4">
            <p className="text-sm text-secondary">{label}</p>
            <p className="mt-2 font-mono text-xl">
              <CurrencyAmount minor={amount} currency={metrics.currency} locale={locale} />
            </p>
          </article>
        ))}
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <article className="rounded-[14px] border border-line bg-surface p-4">
          <p className="text-sm text-secondary">Reconciliation rate</p>
          <p className="mt-2 font-mono text-2xl">{metrics.reconciliationRate}%</p>
          <p className="mt-2 text-sm text-secondary">Allocated collections divided by invoiced revenue.</p>
        </article>
        <article className="rounded-[14px] border border-line bg-surface p-4">
          <p className="text-sm text-secondary">Discrepancies requiring attention</p>
          <p className="mt-2 font-mono text-2xl">{metrics.discrepancyCount}</p>
          <p className="mt-2 text-sm text-secondary">Open exceptions calculated from the current records.</p>
        </article>
      </div>
      <article className="rounded-[14px] border border-line bg-surface p-4">
        <h2 className="text-base font-semibold">Revenue trends</h2>
        {trends.length === 0 ? (
          <EmptyState title="No dated records to chart." />
        ) : (
          <ul className="mt-3 space-y-2">
            {trends.map((point) => (
              <li key={point.label} className="grid gap-1 text-sm sm:grid-cols-[7rem_1fr_1fr]">
                <span className="font-medium">{point.label}</span>
                <span>Invoiced {formatMoney(point.invoicedMinor, metrics.currency, locale)}</span>
                <span>Received {formatMoney(point.receivedMinor, metrics.currency, locale)}</span>
              </li>
            ))}
          </ul>
        )}
      </article>
      <article className="rounded-[14px] border border-line bg-surface p-4">
        <h2 className="text-base font-semibold">Recent reconciliation activity</h2>
        <ul className="mt-3 divide-y divide-line text-sm">
          {activity.map((item) => (
            <li key={item.id} className="py-2">
              <p>{item.text}</p>
              <p className="text-secondary">{item.at}</p>
            </li>
          ))}
        </ul>
      </article>
    </div>
  );
}

function RecordsPanel({ state, locale }: { state: DemoState; locale: string }) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <RecordTable
        title="Sample invoices"
        rows={state.workspace.invoices.map((invoice) => ({
          id: invoice.id,
          reference: invoice.reference,
          party: invoice.customer,
          date: invoice.date,
          amount: invoice.amountMinor,
          remaining: invoiceRemaining(invoice, state.workspace.allocations, state.workspace.adjustments).remaining,
          currency: invoice.currency,
        }))}
        locale={locale}
      />
      <RecordTable
        title="Sample payments and settlements"
        rows={state.workspace.payments.map((payment) => ({
          id: payment.id,
          reference: payment.reference,
          party: payment.payer,
          date: payment.date,
          amount: payment.amountMinor,
          remaining: paymentRemaining(payment, state.workspace.allocations).remaining,
          currency: payment.currency,
        }))}
        locale={locale}
      />
    </div>
  );
}

function RecordTable({
  title,
  rows,
  locale,
}: {
  title: string;
  locale: string;
  rows: Array<{ id: string; reference: string; party: string; date: string; amount: number; remaining: number; currency: string }>;
}) {
  return (
    <section className="rounded-[14px] border border-line bg-surface p-4">
      <h2 className="text-base font-semibold">{title}</h2>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[32rem] text-left text-sm">
          <thead>
            <tr className="border-b border-line text-secondary">
              <th className="py-2 pr-3 font-medium">Reference</th>
              <th className="py-2 pr-3 font-medium">Party</th>
              <th className="py-2 pr-3 font-medium">Date</th>
              <th className="py-2 pr-3 font-medium">Amount</th>
              <th className="py-2 font-medium">Remaining</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-b border-line/70">
                <td className="py-2 pr-3 font-medium">{row.reference}</td>
                <td className="py-2 pr-3">{row.party}</td>
                <td className="py-2 pr-3">{row.date}</td>
                <td className="py-2 pr-3">
                  <CurrencyAmount minor={row.amount} currency={row.currency} locale={locale} />
                </td>
                <td className="py-2">
                  <CurrencyAmount minor={row.remaining} currency={row.currency} locale={locale} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function MatchingPanel({
  state,
  suggestions,
  locale,
  onApprove,
  onReject,
  onPartial,
  onDuplicate,
}: {
  state: DemoState;
  suggestions: MatchSuggestion[];
  locale: string;
  onApprove: (suggestion: MatchSuggestion) => void;
  onReject: (suggestion: MatchSuggestion) => void;
  onPartial: (invoiceId: string, paymentId: string) => void;
  onDuplicate: (paymentId: string, duplicateOf: string) => void;
}) {
  if (!state.run) {
    return <EmptyState title="No reconciliation run yet." body="Run the reconciliation engine to generate suggested matches from the sample records." />;
  }
  return (
    <div className="space-y-4">
      {state.run.duplicates.length > 0 ? (
        <section className="rounded-[14px] border border-line bg-surface p-4">
          <h2 className="text-base font-semibold">Duplicate transactions</h2>
          <ul className="mt-3 space-y-3">
            {state.run.duplicates.map((item) => (
              <li key={item.paymentId} className="text-sm leading-6">
                <p>{item.explanation}</p>
                <button type="button" className="mt-2 min-h-11 font-semibold text-primary" onClick={() => onDuplicate(item.paymentId, item.duplicateOf)}>
                  Mark duplicate
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {suggestions.length === 0 ? (
        <EmptyState title="No pending suggestions." body="Approve or reject the current suggestions, or reset the demo to start again." />
      ) : (
        suggestions.map((suggestion) => (
          <article key={suggestion.id} className="rounded-[14px] border border-line bg-surface p-4">
            <div className="flex flex-wrap items-center gap-2">
              <StatusLabel tone={suggestion.kind === "exact" ? "matched" : "review"}>{suggestion.kind}</StatusLabel>
              <p className="text-sm text-secondary">Score {Math.round(suggestion.score * 100)}</p>
            </div>
            <p className="mt-2 text-sm leading-6">{suggestion.explanation}</p>
            <p className="mt-2 text-sm">
              Suggested amount{" "}
              <CurrencyAmount minor={suggestion.amountMinor} currency={suggestion.currency} locale={locale} />
            </p>
            <ul className="mt-2 list-disc pl-5 text-sm text-secondary">
              {suggestion.reasons.map((reason) => (
                <li key={reason}>{reason}</li>
              ))}
            </ul>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" className="min-h-11 rounded-xl bg-primary px-4 text-sm font-semibold text-white" onClick={() => onApprove(suggestion)}>
                Approve match
              </button>
              <button type="button" className="min-h-11 rounded-xl border border-line px-4 text-sm font-semibold" onClick={() => onReject(suggestion)}>
                Reject match
              </button>
              {suggestion.kind === "partial" ? (
                <button
                  type="button"
                  className="min-h-11 rounded-xl border border-line px-4 text-sm font-semibold"
                  onClick={() => onPartial(suggestion.invoiceIds[0] ?? "", suggestion.paymentIds[0] ?? "")}
                >
                  Allocate partial payment
                </button>
              ) : null}
            </div>
          </article>
        ))
      )}
    </div>
  );
}

function DiscrepancyPanel({
  state,
  locale,
  onResolve,
  onAdjust,
}: {
  state: DemoState;
  locale: string;
  onResolve: (invoiceId: string, classification: "review" | "unresolved" | "confirmed_outstanding") => void;
  onAdjust: (invoiceId: string) => void;
}) {
  const openInvoices = state.workspace.invoices.filter(
    (invoice) => invoiceRemaining(invoice, state.workspace.allocations, state.workspace.adjustments).remaining > 0,
  );
  const unallocated = state.workspace.payments.filter((payment) => paymentRemaining(payment, state.workspace.allocations).remaining > 0);
  return (
    <div className="space-y-4">
      <section className="rounded-[14px] border border-line bg-surface p-4">
        <h2 className="text-base font-semibold">Outstanding invoices</h2>
        <p className="mt-2 text-sm text-secondary">A remaining balance is not confirmed debt until a person classifies it.</p>
        {openInvoices.length === 0 ? (
          <p className="mt-3 text-sm">No outstanding invoice remainders.</p>
        ) : (
          <ul className="mt-3 space-y-3">
            {openInvoices.map((invoice) => {
              const remaining = invoiceRemaining(invoice, state.workspace.allocations, state.workspace.adjustments).remaining;
              const decision = state.workspace.invoiceDecisions.find((item) => item.invoiceId === invoice.id);
              return (
                <li key={invoice.id} className="rounded-xl border border-line p-3 text-sm">
                  <p className="font-medium">
                    {invoice.reference} · {invoice.customer}
                  </p>
                  <p className="mt-1">
                    Remaining <CurrencyAmount minor={remaining} currency={invoice.currency} locale={locale} />
                  </p>
                  <p className="mt-1 text-secondary">{decision ? decision.classification.replaceAll("_", " ") : "Unclassified remainder"}</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <button type="button" className="min-h-11 font-semibold text-primary" onClick={() => onResolve(invoice.id, "review")}>
                      Hold for review
                    </button>
                    <button type="button" className="min-h-11 font-semibold text-primary" onClick={() => onResolve(invoice.id, "unresolved")}>
                      Mark unresolved
                    </button>
                    <button type="button" className="min-h-11 font-semibold text-primary" onClick={() => onResolve(invoice.id, "confirmed_outstanding")}>
                      Confirm outstanding
                    </button>
                    <button type="button" className="min-h-11 font-semibold text-primary" onClick={() => onAdjust(invoice.id)}>
                      Record documented adjustment
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
      <section className="rounded-[14px] border border-line bg-surface p-4">
        <h2 className="text-base font-semibold">Unallocated payments</h2>
        {unallocated.length === 0 ? (
          <p className="mt-3 text-sm">No unallocated payment remainders.</p>
        ) : (
          <ul className="mt-3 space-y-2 text-sm">
            {unallocated.map((payment) => (
              <li key={payment.id}>
                {payment.reference} · {payment.payer} · remaining{" "}
                <CurrencyAmount minor={paymentRemaining(payment, state.workspace.allocations).remaining} currency={payment.currency} locale={locale} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
