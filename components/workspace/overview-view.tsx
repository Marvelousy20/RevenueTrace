"use client";

import Link from "next/link";
import { useState } from "react";
import { PositionStatement } from "@/components/workspace/position-statement";
import { useWorkspace } from "@/components/workspace/workspace-app";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { deriveExceptions } from "@/lib/domain/exceptions";
import { dashboardMetrics } from "@/lib/domain/metrics";
import { orderedCurrencies, summarizeCurrency } from "@/lib/domain/reconciliation";
import { CurrencyAmount } from "@/components/ui/currency-amount";
import type { RecordFilter } from "@/lib/domain/types";
import { hasFinancialRecords } from "@/lib/workspace/state";

export function OverviewView() {
  const { state } = useWorkspace();
  const profile = state.profile;
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [branch, setBranch] = useState("all");
  const invalidRange = Boolean(from && to && from > to);
  const filter: RecordFilter = {
    branch,
    ...(from && !invalidRange ? { from } : {}),
    ...(to && !invalidRange ? { to } : {}),
  };
  const currencies = profile ? orderedCurrencies(state, profile.reportingCurrency, filter) : [];
  const summaries = currencies.map((currency) => summarizeCurrency(state, currency, filter));
  if (!profile) return null;
  const exceptions = deriveExceptions(state, filter);
  const action = nextStep(state, summaries);

  return (
    <div>
      <PageHeader
        title="Overview"
        lede="Figures are calculated from the labelled Northline Trading sample records in this guest session. Unknown means the inputs are not here yet. Zero means the records compute to zero."
        action={
          <Link href="/workspace/invoices" className="inline-flex min-h-11 items-center rounded-xl bg-primary px-4 text-sm font-semibold text-on-primary">
            Review invoices
          </Link>
        }
      />
      <FilterBar
        from={from}
        to={to}
        branch={branch}
        branches={branchOptions(state)}
        invalidRange={invalidRange}
        onFrom={setFrom}
        onTo={setTo}
        onBranch={setBranch}
      />
      {!hasFinancialRecords(state) ? (
        <EmptyState
          title="No records in this workspace."
          body="Add an invoice to start matching payments. Gross sales, collections and outstanding stay unknown until then."
          action={
            <Link href="/workspace/invoices" className="inline-flex min-h-11 items-center rounded-xl border border-line bg-surface px-4 text-sm font-semibold">
              Go to invoices
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {currencies.length === 0 ? (
            <EmptyState title="No monetary records in this filter." body="Clear the period or branch filter, or add an invoice or payment." />
          ) : (
            summaries.map((summary) => {
              const metrics = dashboardMetrics(state, summary.currency);
              return (
                <div key={summary.currency} className="space-y-3">
                  <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                    <MetricCard label="Total invoiced revenue" minor={metrics.totalInvoicedMinor} currency={summary.currency} locale={profile.locale} />
                    <MetricCard label="Total payments received" minor={metrics.paymentsReceivedMinor} currency={summary.currency} locale={profile.locale} />
                    <MetricCard label="Outstanding revenue" minor={metrics.outstandingMinor} currency={summary.currency} locale={profile.locale} />
                    <MetricCard label="Unallocated payments" minor={metrics.unallocatedMinor} currency={summary.currency} locale={profile.locale} />
                  </div>
                  <p className="text-sm text-secondary">
                    Reconciliation rate {metrics.reconciliationRate}%. Discrepancies requiring attention: {metrics.discrepancyCount}.
                  </p>
                  <PositionStatement summary={summary} locale={profile.locale} />
                </div>
              );
            })
          )}
          <section className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="rounded-[14px] border border-line bg-surface p-4">
              <h2 className="text-base font-semibold">Exception summary</h2>
              {exceptions.length === 0 ? (
                <p className="mt-2 text-sm text-secondary">No open exceptions in this filter.</p>
              ) : (
                <ul className="mt-3 divide-y divide-line text-sm">
                  {countCategories(exceptions).map((item) => (
                    <li key={item.label} className="flex items-center justify-between gap-3 py-2">
                      <span>{item.label}</span>
                      <span className="font-mono">{item.count}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="rounded-[14px] border border-primary/30 bg-indigo-soft p-4">
              <h2 className="text-base font-semibold">Next action</h2>
              <p className="mt-2 text-sm leading-6">{action.body}</p>
              <Link href={action.href} className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-primary">
                {action.title}
              </Link>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

function FilterBar({
  from,
  to,
  branch,
  branches,
  invalidRange,
  onFrom,
  onTo,
  onBranch,
}: {
  from: string;
  to: string;
  branch: string;
  branches: string[];
  invalidRange: boolean;
  onFrom: (value: string) => void;
  onTo: (value: string) => void;
  onBranch: (value: string) => void;
}) {
  return (
    <div className="mb-4 grid gap-3 rounded-[14px] border border-line bg-surface p-3 sm:grid-cols-3">
      <label className="text-sm font-medium">
        From
        <input type="date" value={from} onChange={(event) => onFrom(event.target.value)} className="mt-1 h-11 w-full rounded-xl border border-line px-3 text-sm" />
      </label>
      <label className="text-sm font-medium">
        To
        <input type="date" value={to} onChange={(event) => onTo(event.target.value)} className="mt-1 h-11 w-full rounded-xl border border-line px-3 text-sm" />
      </label>
      <label className="text-sm font-medium">
        Branch
        <select value={branch} onChange={(event) => onBranch(event.target.value)} className="mt-1 h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm">
          <option value="all">All branches</option>
          <option value="unassigned">Unassigned</option>
          {branches.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </label>
      {invalidRange ? (
        <p role="alert" className="text-sm text-danger sm:col-span-3">
          The start date is after the end date, so the period is not applied.
        </p>
      ) : (
        <p className="text-xs leading-5 text-secondary sm:col-span-3">
          An allocation counts only when both the invoice and the payment fall inside the filter.
        </p>
      )}
    </div>
  );
}

function branchOptions(state: { profile: { branches: string[] } | null; invoices: { branch: string }[]; payments: { branch: string }[] }): string[] {
  const values = new Set<string>(state.profile?.branches ?? []);
  for (const record of state.invoices) if (record.branch) values.add(record.branch);
  for (const record of state.payments) if (record.branch) values.add(record.branch);
  return [...values].sort();
}

function countCategories(rows: { category: string }[]) {
  const labels: Record<string, string> = {
    unpaid_invoice: "Unpaid invoice",
    unallocated_payment: "Unallocated payment",
    duplicate_record: "Duplicate record",
    missing_settlement: "Missing settlement",
    approved_adjustment: "Approved adjustment",
    unresolved_discrepancy: "Unresolved discrepancy",
    disputed_balance: "Disputed balance",
  };
  const counts = new Map<string, number>();
  for (const row of rows) counts.set(row.category, (counts.get(row.category) ?? 0) + 1);
  return [...counts.entries()].map(([key, count]) => ({ label: labels[key] ?? key, count }));
}

function nextStep(
  state: { invoices: unknown[]; payments: unknown[] },
  summaries: { unclassifiedUnpaidMinor: number; inReviewMinor: number; unallocatedMinor: number | null; confirmedOutstandingMinor: number | null }[],
): { href: string; title: string; body: string } {
  if (state.invoices.length === 0) {
    return {
      href: "/workspace/invoices",
      title: "Review invoices",
      body: "Gross recorded sales stays unknown until a commercial record is present.",
    };
  }
  if (state.payments.length === 0) {
    return {
      href: "/workspace/payments",
      title: "Review payments",
      body: "Collections and unallocated receipts stay unknown until a payment is present.",
    };
  }
  if (summaries.some((summary) => summary.unclassifiedUnpaidMinor > 0 || summary.inReviewMinor > 0)) {
    return {
      href: "/workspace/discrepancies",
      title: "Classify open invoices",
      body: "An unclassified remainder is not confirmed debt. Review it before anyone treats it as recoverable.",
    };
  }
  if (summaries.some((summary) => (summary.unallocatedMinor ?? 0) > 0)) {
    return {
      href: "/workspace/reconciliation",
      title: "Allocate unapplied cash",
      body: "Receipts are waiting to be applied. Allocating a prior receipt recognises collection and does not count as new recovery.",
    };
  }
  if (summaries.some((summary) => (summary.confirmedOutstandingMinor ?? 0) > 0)) {
    return {
      href: "/workspace/recovery",
      title: "Review a recovery draft",
      body: "At least one balance is confirmed outstanding. Draft a statement and copy it. Nothing is sent from here.",
    };
  }
  return {
    href: "/workspace/reports",
    title: "Export the workspace",
    body: "The current position has no unclassified remainder waiting. Export the records you actually entered.",
  };
}

function MetricCard({
  label,
  minor,
  currency,
  locale,
}: {
  label: string;
  minor: number;
  currency: string;
  locale: string;
}) {
  return (
    <article className="rounded-[14px] border border-line bg-surface p-4">
      <p className="text-sm text-secondary">{label}</p>
      <p className="mt-2">
        <CurrencyAmount minor={minor} currency={currency} locale={locale} />
      </p>
    </article>
  );
}
