"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { SAMPLE_LABEL, createSampleWorkspace } from "@/lib/demo/sample";
import { runReconciliation } from "@/lib/domain/matching";
import { dashboardMetrics } from "@/lib/domain/metrics";
import { formatMoney } from "@/lib/domain/money";

export function DemoPreview() {
  const sample = useMemo(() => createSampleWorkspace(), []);
  const metrics = dashboardMetrics(sample, "USD");
  const [ran, setRan] = useState(false);
  const run = ran ? runReconciliation(sample, "2026-11-18T09:00:00.000Z") : null;

  return (
    <figure className="rounded-[16px] bg-gradient-to-br from-[#4338CA] via-[#3b4fd8] to-[#2563EB] p-px" aria-labelledby="demo-preview-caption">
      <div className="rounded-[15px] bg-surface p-4 sm:p-5">
        <figcaption id="demo-preview-caption" className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-semibold text-ink">Sample reconciliation preview</span>
          <span className="text-xs font-semibold text-warning">{SAMPLE_LABEL}</span>
        </figcaption>
        <ol className="mt-4 grid gap-2 text-sm sm:grid-cols-4">
          {["Financial records", "AI-assisted matching", "Discrepancy detection", "Verified financial position"].map((step, index) => (
            <li key={step} className="rounded-xl border border-line bg-canvas px-3 py-2">
              <span className="font-mono text-[11px] text-primary">0{index + 1}</span>
              <p className="mt-1 font-medium">{step}</p>
            </li>
          ))}
        </ol>
        <dl className="mt-4 grid gap-3 sm:grid-cols-2">
          <PreviewMetric label="Invoiced" value={formatMoney(metrics.totalInvoicedMinor, "USD", "en-GB")} />
          <PreviewMetric label="Received" value={formatMoney(metrics.paymentsReceivedMinor, "USD", "en-GB")} />
          <PreviewMetric label="Outstanding" value={formatMoney(metrics.outstandingMinor, "USD", "en-GB")} />
          <PreviewMetric label="Unallocated" value={formatMoney(metrics.unallocatedMinor, "USD", "en-GB")} />
        </dl>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            className="inline-flex min-h-11 items-center rounded-xl bg-primary px-4 text-sm font-semibold text-on-primary"
            onClick={() => setRan(true)}
          >
            Run sample matching
          </button>
          <Link href="/demo" className="inline-flex min-h-11 items-center rounded-xl border border-line px-4 text-sm font-semibold">
            Open the live demo
          </Link>
        </div>
        {run ? (
          <p className="mt-3 text-sm leading-6 text-secondary">
            The engine suggested {run.suggestions.length} {run.suggestions.length === 1 ? "match" : "matches"} and flagged {run.duplicates.length} duplicate {run.duplicates.length === 1 ? "transaction" : "transactions"} from the sample records.
          </p>
        ) : (
          <p className="mt-3 text-sm leading-6 text-secondary">
            These totals come from the labelled sample ledger. Open the demo to approve matches, allocate partial payments and export results.
          </p>
        )}
      </div>
    </figure>
  );
}

function PreviewMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-line px-3 py-2">
      <dt className="text-xs text-secondary">{label}</dt>
      <dd className="mt-1 font-mono text-sm">{value}</dd>
    </div>
  );
}
