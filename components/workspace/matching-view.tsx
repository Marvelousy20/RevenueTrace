"use client";

import { useState } from "react";
import { AllocationPanel } from "@/components/workspace/allocation-panel";
import { useWorkspace } from "@/components/workspace/workspace-app";
import { CurrencyAmount } from "@/components/ui/currency-amount";
import { EmptyState } from "@/components/ui/empty-state";
import { Notice, PageHeader } from "@/components/ui/page-header";
import { runReconciliation, type MatchSuggestion, type ReconciliationRun } from "@/lib/domain/matching";
import { decisionForInvoice, decisionForPayment, invoiceRemaining, paymentRemaining } from "@/lib/domain/reconciliation";
import { newId } from "@/lib/domain/validation";
import Link from "next/link";

export function MatchingView() {
  const { state, dispatch } = useWorkspace();
  const profile = state.profile;
  const currencies = [...new Set([...state.invoices.map((item) => item.currency), ...state.payments.map((item) => item.currency)])].sort();
  const [currency, setCurrency] = useState(profile && currencies.includes(profile.reportingCurrency) ? profile.reportingCurrency : currencies[0] ?? "");
  const [invoiceIds, setInvoiceIds] = useState<string[]>([]);
  const [paymentIds, setPaymentIds] = useState<string[]>([]);
  const [run, setRun] = useState<ReconciliationRun | null>(null);
  const [rejected, setRejected] = useState<string[]>([]);
  const [matchError, setMatchError] = useState("");

  if (!profile) return null;

  const invoices = state.invoices.filter((invoice) => invoice.currency === currency && decisionForInvoice(invoice.id, state.invoiceDecisions)?.classification !== "duplicate");
  const payments = state.payments.filter((payment) => payment.currency === currency && decisionForPayment(payment.id, state.paymentDecisions)?.classification !== "duplicate");
  const selectedInvoices = invoices.filter((invoice) => invoiceIds.includes(invoice.id));
  const selectedPayments = payments.filter((payment) => paymentIds.includes(payment.id));

  function toggle(list: string[], id: string, setList: (value: string[]) => void) {
    setList(list.includes(id) ? list.filter((item) => item !== id) : [...list, id]);
  }

  function approveSuggestion(suggestion: MatchSuggestion) {
    const now = new Date().toISOString();
    const paymentId = suggestion.paymentIds[0];
    if (!paymentId) return;
    const allocations = suggestion.invoiceIds.flatMap((invoiceId) => {
      const invoice = state.invoices.find((item) => item.id === invoiceId);
      const payment = state.payments.find((item) => item.id === paymentId);
      if (!invoice || !payment) return [];
      const amountMinor =
        suggestion.kind === "combined"
          ? invoiceRemaining(invoice, state.allocations, state.adjustments).remaining
          : Math.min(
              suggestion.amountMinor,
              invoiceRemaining(invoice, state.allocations, state.adjustments).remaining,
              paymentRemaining(payment, state.allocations).remaining,
            );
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
      setMatchError("That suggestion can no longer be allocated against the remaining balances.");
      return;
    }
    dispatch({ type: "allocate", allocations });
    setRun(runReconciliation({ ...state, allocations: [...state.allocations, ...allocations] }));
  }

  return (
    <div>
      <PageHeader title="Reconciliation" lede="Run the reconciliation engine for suggested matches, then approve, reject or allocate records that share a currency. Undo restores both remainders." />
      <Notice>Suggested matches include an explanation. An allocation is saved only after you confirm it. Unresolved discrepancies are not treated as confirmed debt.</Notice>
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          className="inline-flex min-h-11 items-center rounded-xl bg-primary px-4 text-sm font-semibold text-on-primary"
          onClick={() => {
            setMatchError("");
            setRun(runReconciliation(state));
          }}
        >
          Run reconciliation
        </button>
      </div>
      {matchError ? (
        <p role="alert" className="mt-3 text-sm text-danger">
          {matchError}
        </p>
      ) : null}
      {run ? (
        <section className="mt-4 space-y-3">
          <h2 className="text-base font-semibold">Suggested matches</h2>
          {run.duplicates.map((item) => (
            <p key={item.paymentId} className="rounded-[14px] border border-line bg-surface p-4 text-sm leading-6">
              {item.explanation}
            </p>
          ))}
          {run.suggestions.length === 0 ? (
            <EmptyState title="No suggested matches." body="Inspect the sample invoices and payments, or allocate records manually below." />
          ) : (
            run.suggestions
              .filter((suggestion) => !rejected.includes(suggestion.id))
              .map((suggestion) => (
              <article key={suggestion.id} className="rounded-[14px] border border-line bg-surface p-4">
                <p className="text-sm font-semibold capitalize">{suggestion.kind} match</p>
                <p className="mt-2 text-sm leading-6">{suggestion.explanation}</p>
                <ul className="mt-2 list-disc pl-5 text-sm text-secondary">
                  {suggestion.reasons.map((reason) => (
                    <li key={reason}>{reason}</li>
                  ))}
                </ul>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    className="min-h-11 rounded-xl bg-primary px-4 text-sm font-semibold text-on-primary"
                    onClick={() => approveSuggestion(suggestion)}
                  >
                    Approve match
                  </button>
                  <button
                    type="button"
                    className="min-h-11 rounded-xl border border-line px-4 text-sm font-semibold"
                    onClick={() => setRejected((current) => [...current, suggestion.id])}
                  >
                    Reject match
                  </button>
                </div>
              </article>
            ))
          )}
        </section>
      ) : null}
      {currencies.length === 0 ? (
        <div className="mt-4">
          <EmptyState
            title="No invoices or payments to match."
            body="Open invoices and payments to inspect the sample ledger."
            action={
              <Link href="/workspace/invoices" className="inline-flex min-h-11 items-center rounded-xl bg-primary px-4 text-sm font-semibold text-on-primary">
                Go to invoices
              </Link>
            }
          />
        </div>
      ) : (
        <>
          <label className="mt-4 block max-w-xs text-sm font-medium">
            Currency
            <select
              value={currency}
              onChange={(event) => {
                setCurrency(event.target.value);
                setInvoiceIds([]);
                setPaymentIds([]);
              }}
              className="mt-1 h-11 w-full rounded-xl border border-line bg-surface px-3"
            >
              {currencies.map((code) => (
                <option key={code} value={code}>
                  {code}
                </option>
              ))}
            </select>
          </label>
          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <RecordList
              title="Invoices and sales"
              empty="No commercial records in this currency."
              rows={invoices.map((invoice) => {
                const remaining = invoiceRemaining(invoice, state.allocations, state.adjustments).remaining;
                return {
                  id: invoice.id,
                  title: invoice.reference,
                  detail: `${invoice.customer} · ${invoice.date}`,
                  remaining,
                  disabled: remaining === 0,
                };
              })}
              selected={invoiceIds}
              onToggle={(id) => toggle(invoiceIds, id, setInvoiceIds)}
              currency={currency}
              locale={profile.locale}
            />
            <RecordList
              title="Payments"
              empty="No payments in this currency."
              rows={payments.map((payment) => {
                const remaining = paymentRemaining(payment, state.allocations).remaining;
                return {
                  id: payment.id,
                  title: payment.reference,
                  detail: `${payment.payer} · ${payment.origin === "new_cash" ? "New cash" : "Prior receipt"}`,
                  remaining,
                  disabled: remaining === 0,
                };
              })}
              selected={paymentIds}
              onToggle={(id) => toggle(paymentIds, id, setPaymentIds)}
              currency={currency}
              locale={profile.locale}
            />
          </div>
          <div className="mt-4">
            <AllocationPanel invoices={selectedInvoices} payments={selectedPayments} currency={currency} locale={profile.locale} />
          </div>
        </>
      )}
    </div>
  );
}

function RecordList({
  title,
  empty,
  rows,
  selected,
  onToggle,
  currency,
  locale,
}: {
  title: string;
  empty: string;
  rows: { id: string; title: string; detail: string; remaining: number; disabled: boolean }[];
  selected: string[];
  onToggle: (id: string) => void;
  currency: string;
  locale: string;
}) {
  return (
    <section className="rounded-[14px] border border-line bg-surface">
      <h2 className="border-b border-line px-4 py-3 text-sm font-semibold">{title}</h2>
      {rows.length === 0 ? (
        <p className="px-4 py-4 text-sm text-secondary">{empty}</p>
      ) : (
        <ul className="max-h-[420px] divide-y divide-line overflow-y-auto">
          {rows.map((row) => (
            <li key={row.id} className="flex items-center gap-3 px-3 py-2">
              <label className="inline-flex min-h-11 min-w-11 items-center justify-center">
                <input type="checkbox" checked={selected.includes(row.id)} disabled={row.disabled} onChange={() => onToggle(row.id)} aria-label={`Select ${row.title}`} />
              </label>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{row.title}</p>
                <p className="truncate text-xs text-secondary">{row.detail}</p>
              </div>
              <div className="text-right">
                <CurrencyAmount minor={row.remaining} currency={currency} locale={locale} />
                <p className="text-xs text-secondary">{row.disabled ? "No remainder" : "Remaining"}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
