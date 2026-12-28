"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { InsightsView } from "@/components/workspace/insights-view";
import { MatchingView } from "@/components/workspace/matching-view";
import { OverviewView } from "@/components/workspace/overview-view";
import { RecordsView } from "@/components/workspace/records-view";
import { ExceptionsView } from "@/components/workspace/exceptions-view";
import { ReportsView } from "@/components/workspace/reports-view";
import { useWorkspace } from "@/components/workspace/workspace-app";
import { SAMPLE_LABEL } from "@/lib/demo/sample";
import { dashboardMetrics } from "@/lib/domain/metrics";
import { formatMoney } from "@/lib/domain/money";

const stages = [
  {
    id: "scenario",
    title: "Understand the business scenario",
    body: "Northline Trading is a fictional wholesaler. Customers pay by bank transfer and card settlement. Some invoices are paid in full, some in part, and some receipts do not yet have a clear invoice. The first job is to understand that operating problem before looking at totals.",
  },
  {
    id: "records",
    title: "Explore invoices and incoming payments",
    body: "Open the sample invoices, then the bank transactions and gateway settlements. These are labelled sample records. They show what was billed and what arrived.",
  },
  {
    id: "reconcile",
    title: "Run AI-assisted reconciliation",
    body: "Run the reconciliation engine on the sample ledger. Suggested matches come from the same engine used in the guest workspace. AI analysis, when requested, uses the live server route or a labelled rule-based fallback.",
  },
  {
    id: "review",
    title: "Review match types and discrepancies",
    body: "Look for exact matches, partial payments, combined payments and remaining discrepancies. A suggestion is not a confirmed allocation until a person approves it.",
  },
  {
    id: "decide",
    title: "Approve or reject suggested matches",
    body: "Approve a suggestion to apply the payment, or reject it if the evidence is not strong enough. Rejected suggestions stay out of the confirmed position.",
  },
  {
    id: "position",
    title: "Read the before-and-after financial position",
    body: "The figures below are calculated from the sample records. Approving a match should change outstanding revenue, unallocated payments and the reconciliation rate.",
  },
  {
    id: "insights",
    title: "Explore AI insights and recommendations",
    body: "Ask for a summary, match review or discrepancy explanation. Recommendations do not replace human approval, and they cannot invent a balance that the records do not support.",
  },
] as const;

export function GuidedDemo() {
  const { state } = useWorkspace();
  const [step, setStep] = useState(0);
  const [baseline] = useState(() => dashboardMetrics(state, "USD"));
  const current = stages[step] ?? stages[0];
  const metrics = useMemo(() => dashboardMetrics(state, "USD"), [state]);
  const locale = "en-GB";

  return (
    <div>
      <div className="flex flex-col gap-3 rounded-[14px] border border-line bg-surface p-4 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="text-sm font-semibold text-primary">Guided demo · Step {step + 1} of {stages.length}</p>
          <h2 className="mt-1 font-display text-2xl font-semibold tracking-[-0.02em]">{current.title}</h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-secondary">{current.body}</p>
          <p className="mt-2 text-sm font-semibold text-ink">{SAMPLE_LABEL}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/workspace" className="inline-flex min-h-11 items-center rounded-xl border border-line px-4 text-sm font-semibold">
            Skip walkthrough
          </Link>
        </div>
      </div>

      <ol className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-7" aria-label="Walkthrough progress">
        {stages.map((stage, index) => (
          <li key={stage.id}>
            <button
              type="button"
              onClick={() => setStep(index)}
              aria-current={index === step ? "step" : undefined}
              className={`min-h-11 w-full rounded-xl border px-2 py-2 text-left text-xs font-semibold ${
                index === step ? "border-primary bg-indigo-soft text-ink" : "border-line bg-surface text-secondary"
              }`}
            >
              <span className="font-mono">0{index + 1}</span>
              <span className="mt-1 block">{stage.title}</span>
            </button>
          </li>
        ))}
      </ol>

      {step === 0 ? (
        <section className="mt-6 rounded-[14px] border border-line bg-surface p-5">
          <h3 className="text-lg font-semibold">What Northline needs to know</h3>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-secondary">
            <li>Which invoices have been paid in full.</li>
            <li>Which customers paid only part of an invoice.</li>
            <li>Which receipts arrived as one transfer covering more than one invoice.</li>
            <li>Which amounts remain unexplained, duplicated or still outstanding.</li>
          </ul>
          <p className="mt-4 text-sm leading-6 text-secondary">
            Continue when you are ready to inspect the sample invoices and payments. Totals appear after the business problem is clear.
          </p>
        </section>
      ) : null}

      {step === 1 ? (
        <div className="mt-6 space-y-6">
          <RecordsView section="invoices" />
          <RecordsView section="payments" />
        </div>
      ) : null}

      {step === 2 || step === 3 || step === 4 ? (
        <div className="mt-6 space-y-6">
          <MatchingView />
          {step === 2 ? (
            <InsightsView
              scope="demo"
              taskIds={["match"]}
            />
          ) : null}
        </div>
      ) : null}

      {step === 3 ? (
        <div className="mt-6">
          <ExceptionsView />
        </div>
      ) : null}

      {step === 5 ? (
        <section className="mt-6 space-y-4">
          <OverviewView />
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <CompareMetric label="Outstanding before" value={formatMoney(baseline.outstandingMinor, "USD", locale)} />
            <CompareMetric label="Outstanding now" value={formatMoney(metrics.outstandingMinor, "USD", locale)} />
            <CompareMetric label="Unallocated before" value={formatMoney(baseline.unallocatedMinor, "USD", locale)} />
            <CompareMetric label="Unallocated now" value={formatMoney(metrics.unallocatedMinor, "USD", locale)} />
          </div>
          <p className="text-sm leading-6 text-secondary">
            Reconciliation rate is now {metrics.reconciliationRate}%. These figures update from the sample records after you approve matches.
          </p>
          <ReportsView />
        </section>
      ) : null}

      {step === 6 ? (
        <div className="mt-6">
          <InsightsView scope="demo" />
        </div>
      ) : null}

      <div className="mt-6 flex flex-wrap gap-2">
        <button
          type="button"
          className="min-h-11 rounded-xl border border-line px-4 text-sm font-semibold disabled:opacity-50"
          disabled={step === 0}
          onClick={() => setStep((value) => Math.max(0, value - 1))}
        >
          Previous step
        </button>
        {step < stages.length - 1 ? (
          <button
            type="button"
            className="min-h-11 rounded-xl bg-primary px-4 text-sm font-semibold text-on-primary"
            onClick={() => setStep((value) => Math.min(stages.length - 1, value + 1))}
          >
            Next step
          </button>
        ) : (
          <Link href="/workspace" className="inline-flex min-h-11 items-center rounded-xl bg-primary px-4 text-sm font-semibold text-on-primary">
            Explore the guest workspace
          </Link>
        )}
      </div>
    </div>
  );
}

function CompareMetric({ label, value }: { label: string; value: string }) {
  return (
    <article className="rounded-[14px] border border-line bg-surface p-4">
      <p className="text-sm text-secondary">{label}</p>
      <p className="mt-2 font-mono text-lg">{value}</p>
    </article>
  );
}
