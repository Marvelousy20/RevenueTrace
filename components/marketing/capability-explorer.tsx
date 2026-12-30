"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { SAMPLE_LABEL, createSampleWorkspace } from "@/lib/demo/sample";
import { runReconciliation } from "@/lib/domain/matching";
import { dashboardMetrics } from "@/lib/domain/metrics";
import { formatMoney } from "@/lib/domain/money";
import { displayTitle } from "@/lib/layout";

const sample = createSampleWorkspace();
const run = runReconciliation(sample, "2026-11-18T09:00:00.000Z");
const metrics = dashboardMetrics(sample, "USD");
const exact = run.suggestions.find((item) => item.kind === "exact");
const partial = run.suggestions.find((item) => item.kind === "partial");
const unmatched = sample.payments.find((payment) => run.unmatchedPaymentIds.includes(payment.id));
const exactInvoice = sample.invoices.find((invoice) => invoice.id === "inv-2401") ?? sample.invoices[0];

const capabilities = [
  {
    id: "reconcile",
    title: "Reconcile payments",
    body: "Connect invoices and receipts, see suggested allocations and review each match before it changes the position.",
    href: "/platform",
  },
  {
    id: "discrepancies",
    title: "Detect discrepancies",
    body: "Surface duplicates, partial or combined payments and unallocated receipts without treating every gap as debt.",
    href: "/platform",
  },
  {
    id: "outstanding",
    title: "Verify outstanding revenue",
    body: "Keep proposed balances, confirmed debt and documented adjustments distinct until a person classifies the remainder.",
    href: "/how-it-works",
  },
  {
    id: "recovery",
    title: "Manage recovery",
    body: "Prioritise confirmed outstanding amounts and prepare follow-up only after the balance has been verified.",
    href: "/how-it-works",
  },
  {
    id: "reporting",
    title: "Reporting and visibility",
    body: "Read the verified position, export reviewed results and see which items still need a decision.",
    href: "/workspace",
  },
] as const;

export function CapabilityExplorer() {
  const [active, setActive] = useState<(typeof capabilities)[number]["id"]>("reconcile");
  const tablistId = useId();
  const selected = capabilities.find((item) => item.id === active) ?? capabilities[0];

  return (
    <section className="py-16 md:py-24" aria-labelledby="capabilities-heading">
      <div className="mx-auto w-full max-w-[1240px] px-5 md:px-8 lg:px-10">
        <h2 id="capabilities-heading" className={displayTitle}>
          The work of matching, reviewing and recovering.
        </h2>
        <p className="mt-4 max-w-2xl text-lg leading-8 text-secondary">
          AI suggests relationships across invoices, receipts and bank records. Your team confirms what changes the position.
        </p>

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          <div role="tablist" aria-label="Platform capabilities" id={tablistId} className="flex flex-col gap-1 lg:col-span-5">
            {capabilities.map((item) => {
              const selectedTab = item.id === active;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  id={`${tablistId}-${item.id}`}
                  aria-selected={selectedTab}
                  aria-controls={`${tablistId}-panel`}
                  tabIndex={selectedTab ? 0 : -1}
                  onClick={() => setActive(item.id)}
                  onKeyDown={(event) => {
                    const index = capabilities.findIndex((capability) => capability.id === active);
                    if (event.key === "ArrowDown" || event.key === "ArrowRight") {
                      event.preventDefault();
                      setActive(capabilities[(index + 1) % capabilities.length].id);
                    }
                    if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
                      event.preventDefault();
                      setActive(capabilities[(index - 1 + capabilities.length) % capabilities.length].id);
                    }
                  }}
                  className={`rounded-[14px] border px-4 py-4 text-left transition-colors duration-200 ${
                    selectedTab ? "border-primary bg-primary-soft" : "border-transparent hover:bg-surface"
                  }`}
                >
                  <span className="block text-base font-semibold text-ink">{item.title}</span>
                  <span className="mt-1 block text-sm leading-6 text-secondary">{item.body}</span>
                </button>
              );
            })}
          </div>

          <div
            role="tabpanel"
            id={`${tablistId}-panel`}
            aria-labelledby={`${tablistId}-${selected.id}`}
            className="rounded-[20px] border border-line bg-surface p-4 md:p-6 lg:col-span-7"
          >
            <p className="text-xs font-semibold text-warning">{SAMPLE_LABEL}</p>
            <div className="mt-4">{visualFor(selected.id)}</div>
            <p className="mt-5 text-sm">
              <Link href={selected.href} className="font-semibold text-primary hover:text-primary-hover">
                Continue with {selected.title.toLowerCase()}
              </Link>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function visualFor(id: (typeof capabilities)[number]["id"]) {
  if (id === "discrepancies") {
    return (
      <div className="space-y-3">
        <VisualRow label="Duplicate receipt" value="Held for review" note="A repeated line is flagged before either amount is allocated twice" />
        <VisualRow
          label="Partial payment"
          value={partial ? formatMoney(partial.amountMinor, partial.currency, "en-GB") : "Partial allocation"}
          note="The unpaid remainder stays visible on the invoice"
        />
        <VisualRow
          label="Unallocated receipt"
          value={unmatched ? formatMoney(unmatched.amountMinor, unmatched.currency, "en-GB") : "Unmatched cash"}
          note="Received, not yet applied to a sales record"
        />
      </div>
    );
  }

  if (id === "outstanding") {
    return (
      <dl className="grid gap-3 sm:grid-cols-2">
        <Metric label="Invoiced" value={formatMoney(metrics.totalInvoicedMinor, "USD", "en-GB")} />
        <Metric label="Received" value={formatMoney(metrics.paymentsReceivedMinor, "USD", "en-GB")} />
        <Metric label="Outstanding before review" value={formatMoney(metrics.outstandingMinor, "USD", "en-GB")} />
        <Metric label="Unallocated receipts" value={formatMoney(metrics.unallocatedMinor, "USD", "en-GB")} />
        <p className="sm:col-span-2 text-sm leading-6 text-secondary">
          Outstanding here is the unpaid invoice remainder. It is not confirmed debt until a person classifies it.
        </p>
      </dl>
    );
  }

  if (id === "recovery") {
    return (
      <div className="space-y-3">
        <VisualRow label="Confirmed outstanding" value="Only after classification" note="Eligible for a recovery follow-up" />
        <VisualRow label="Unallocated cash" value="Held separately" note="Not added to the amount a customer owes" />
        <VisualRow label="Follow-up draft" value="Needs approval" note="A recommendation does not send a collection message" />
      </div>
    );
  }

  if (id === "reporting") {
    return (
      <div className="space-y-3">
        <VisualRow label="Reconciliation rate" value={`${metrics.reconciliationRate}%`} note="Calculated from approved allocations" />
        <VisualRow label="Items needing attention" value={String(metrics.discrepancyCount)} note="Open discrepancies in the sample ledger" />
        <VisualRow label="Export" value="Reviewed results" note="CSV export of the current guest position" />
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <VisualRow
        label="Exact match"
        value={exact ? `${exact.invoiceIds.length} invoice · ${formatMoney(exact.amountMinor, exact.currency, "en-GB")}` : "INV-2401"}
        note={exact?.reasons[0] ?? "Reference, amount and payer agree"}
      />
      <VisualRow
        label="Suggested allocation"
        value={exactInvoice ? formatMoney(exactInvoice.amountMinor, exactInvoice.currency, "en-GB") : "—"}
        note="Invoice against the matching bank receipt"
      />
      <VisualRow label="Status" value="Review required" note="Approval is a separate human action" />
    </div>
  );
}

function VisualRow({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <div className="rounded-[14px] border border-line bg-elevated px-4 py-3">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-semibold text-ink">{label}</p>
        <p className="font-mono text-sm tabular text-ink">{value}</p>
      </div>
      <p className="mt-1 text-sm leading-6 text-secondary">{note}</p>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[14px] border border-line bg-elevated px-4 py-3">
      <dt className="text-sm text-secondary">{label}</dt>
      <dd className="mt-1 font-mono text-lg tabular text-ink">{value}</dd>
    </div>
  );
}
