"use client";

import { useState } from "react";
import { PositionStatement } from "@/components/workspace/position-statement";
import { useWorkspace } from "@/components/workspace/workspace-app";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { buildWorkspaceCsv, downloadText } from "@/lib/domain/csv";
import { orderedCurrencies, summarizeCurrency } from "@/lib/domain/reconciliation";
import type { RecordFilter } from "@/lib/domain/types";
import { fileSlug, formatTimestamp } from "@/lib/format";
import { hasFinancialRecords } from "@/lib/workspace/state";

export function ReportsView() {
  const { state } = useWorkspace();
  const profile = state.profile;
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [branch, setBranch] = useState("all");
  const [status, setStatus] = useState("");
  if (!profile) return null;
  const invalidRange = Boolean(from && to && from > to);
  const filter: RecordFilter = {
    branch,
    ...(from && !invalidRange ? { from } : {}),
    ...(to && !invalidRange ? { to } : {}),
  };
  const currencies = orderedCurrencies(state, profile.reportingCurrency, filter);
  const branches = [...new Set([...profile.branches, ...state.invoices.map((item) => item.branch), ...state.payments.map((item) => item.branch)].filter(Boolean))].sort();

  function exportCsv() {
    const exportedAt = new Date().toISOString();
    const csv = buildWorkspaceCsv(state, exportedAt);
    downloadText(`${fileSlug(profile?.businessName ?? "workspace")}-reconciliation.csv`, csv);
    setStatus(`CSV downloaded at ${formatTimestamp(exportedAt, profile?.locale ?? "en", profile?.timeZone ?? "UTC")}.`);
  }

  return (
    <div>
      <PageHeader
        title="Reports"
        lede="A summary of the labelled sample records in this guest session. The CSV contains the sample rows, allocations and decisions from this session."
        action={
          <div className="flex gap-2">
            <button type="button" className="min-h-11 rounded-xl border border-line bg-surface px-4 text-sm font-semibold" onClick={() => window.print()}>
              Print summary
            </button>
            <button type="button" className="min-h-11 rounded-xl bg-primary px-4 text-sm font-semibold text-on-primary" onClick={exportCsv}>
              Download CSV
            </button>
          </div>
        }
      />
      <p className="mb-4 text-sm leading-6 text-secondary">
        Text fields that begin with =, +, - or @ are prefixed in the CSV so a spreadsheet does not treat them as formulas. The download starts immediately.
      </p>
      <div className="no-print mb-4 grid gap-3 rounded-[14px] border border-line bg-surface p-3 sm:grid-cols-3">
        <label className="text-sm font-medium">From<input type="date" value={from} onChange={(event) => setFrom(event.target.value)} className="mt-1 h-11 w-full rounded-xl border border-line px-3" /></label>
        <label className="text-sm font-medium">To<input type="date" value={to} onChange={(event) => setTo(event.target.value)} className="mt-1 h-11 w-full rounded-xl border border-line px-3" /></label>
        <label className="text-sm font-medium">
          Branch
          <select value={branch} onChange={(event) => setBranch(event.target.value)} className="mt-1 h-11 w-full rounded-xl border border-line bg-surface px-3">
            <option value="all">All branches</option>
            <option value="unassigned">Unassigned</option>
            {branches.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
        </label>
        {invalidRange ? <p role="alert" className="text-sm text-danger sm:col-span-3">The start date is after the end date, so the period is not applied.</p> : null}
      </div>
      <p role="status" className="mb-3 text-sm" aria-live="polite">{status}</p>
      <div className="mb-4 hidden print:block">
        <h2 className="text-xl font-semibold">{profile.businessName}</h2>
        <p className="text-sm">Local session summary · {profile.reportingCurrency} · {profile.country}</p>
      </div>
      {!hasFinancialRecords(state) ? (
        <EmptyState title="No records to summarise." body="The CSV will still download a session line. Reset the guest session to restore the labelled sample records." />
      ) : currencies.length === 0 ? (
        <EmptyState title="No monetary records in this filter." />
      ) : (
        <div className="space-y-4">
          {currencies.map((currency) => (
            <PositionStatement key={currency} summary={summarizeCurrency(state, currency, filter)} locale={profile.locale} />
          ))}
        </div>
      )}
    </div>
  );
}
