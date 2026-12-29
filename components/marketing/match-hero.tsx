"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { SAMPLE_LABEL, createSampleWorkspace } from "@/lib/demo/sample";
import { runReconciliation } from "@/lib/domain/matching";
import { formatMoney } from "@/lib/domain/money";

export function MatchHero() {
  const sample = useMemo(() => createSampleWorkspace(), []);
  const invoice = sample.invoices.find((item) => item.id === "inv-2401") ?? sample.invoices[0];
  const payment = sample.payments.find((item) => item.id === "pay-901") ?? sample.payments[0];
  const [ran, setRan] = useState(false);
  const run = ran ? runReconciliation(sample, "2026-11-18T09:00:00.000Z") : null;
  const suggestion = run?.suggestions.find((item) => item.invoiceIds.includes("inv-2401") && item.paymentIds.includes("pay-901"));

  if (!invoice || !payment) return null;

  return (
    <figure className="relative rounded-[22px] border border-line bg-elevated p-4 shadow-[0_18px_50px_rgb(16_27_43_/_0.06)] md:p-5" aria-labelledby="match-hero-caption">
      <div className="pointer-events-none absolute inset-0 rounded-[22px] dot-field opacity-40" aria-hidden="true" />
      <figcaption id="match-hero-caption" className="relative mb-4 flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-semibold text-ink">AI-assisted match</span>
        <span className="text-xs font-semibold text-warning">{SAMPLE_LABEL}</span>
      </figcaption>

      <div className="relative grid gap-0">
        <RecordPanel
          kind="Invoice"
          reference={invoice.reference}
          party={invoice.customer}
          amount={formatMoney(invoice.amountMinor, invoice.currency, "en-GB")}
          date="3 Nov 2026"
        />
        <Connector />
        <div className="rounded-[16px] border border-primary/30 bg-primary-soft p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-semibold text-ink">Suggested match</p>
            <span className="rounded-full bg-warning-soft px-2.5 py-1 text-xs font-semibold text-warning">Review required</span>
          </div>
          <p className="mt-2 text-sm leading-6 text-secondary">
            {invoice.reference} and payment {payment.reference} share a reference, amount and payer. A person still confirms the allocation.
          </p>
          <p className="mt-3 font-mono text-sm tabular text-ink">
            Suggested allocation {formatMoney(Math.min(invoice.amountMinor, payment.amountMinor), invoice.currency, "en-GB")}
          </p>
        </div>
        <Connector />
        <RecordPanel
          kind="Bank receipt"
          reference={payment.reference}
          party={payment.payer}
          amount={formatMoney(payment.amountMinor, payment.currency, "en-GB")}
          date="4 Nov 2026"
        />
      </div>

      <div className="relative mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          className="inline-flex min-h-11 items-center rounded-[12px] bg-primary px-4 text-sm font-semibold text-on-primary hover:bg-primary-hover"
          onClick={() => setRan(true)}
        >
          Run sample matching
        </button>
        <Link href="/demo" className="inline-flex min-h-11 items-center rounded-[12px] border border-line bg-canvas px-4 text-sm font-semibold text-ink hover:bg-muted">
          Open the live demo
        </Link>
      </div>
      {run ? (
        <p className="relative mt-3 text-sm leading-6 text-secondary">
          The engine suggested {run.suggestions.length} {run.suggestions.length === 1 ? "match" : "matches"}
          {suggestion ? `, including ${suggestion.kind} for ${invoice.reference}` : ""} and flagged {run.duplicates.length} duplicate{" "}
          {run.duplicates.length === 1 ? "transaction" : "transactions"} from the sample records.
        </p>
      ) : (
        <p className="relative mt-3 text-sm leading-6 text-secondary">
          These figures come from the labelled Northline Trading sample ledger. Open the demo to approve matches, allocate partial payments and export results.
        </p>
      )}
    </figure>
  );
}

function Connector() {
  return (
    <div className="relative flex h-8 items-center justify-center" aria-hidden="true">
      <span className="h-8 w-px bg-line" />
      <span className="absolute h-2 w-2 rounded-full bg-primary" />
    </div>
  );
}

function RecordPanel({
  kind,
  reference,
  party,
  amount,
  date,
}: {
  kind: string;
  reference: string;
  party: string;
  amount: string;
  date: string;
}) {
  return (
    <div className="rounded-[16px] border border-line bg-canvas p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-secondary">{kind}</p>
          <p className="mt-1 font-display text-lg font-semibold tracking-[-0.02em] text-ink">{reference}</p>
          <p className="mt-1 text-sm text-secondary">
            {party} · {date}
          </p>
        </div>
        <p className="shrink-0 font-mono text-sm tabular text-ink">{amount}</p>
      </div>
    </div>
  );
}
