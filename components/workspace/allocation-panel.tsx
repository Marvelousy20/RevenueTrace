"use client";

import { useState } from "react";
import { useWorkspace } from "@/components/workspace/workspace-app";
import { CurrencyAmount } from "@/components/ui/currency-amount";
import { validateAllocations } from "@/lib/domain/allocation";
import { minorToDecimal, parseMoneyToMinor } from "@/lib/domain/money";
import { invoiceRemaining, paymentRemaining } from "@/lib/domain/reconciliation";
import type { AllocationDraft, InvoiceRecord, PaymentRecord } from "@/lib/domain/types";
import { newId } from "@/lib/domain/validation";

export function AllocationPanel({
  invoices,
  payments,
  currency,
  locale,
}: {
  invoices: InvoiceRecord[];
  payments: PaymentRecord[];
  currency: string;
  locale: string;
}) {
  const { state, dispatch } = useWorkspace();
  const [amounts, setAmounts] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<string[]>([]);
  const [status, setStatus] = useState("");
  const mode =
    invoices.length === 0 || payments.length === 0
      ? "empty"
      : invoices.length > 1 && payments.length > 1
        ? "blocked"
        : invoices.length === 1 && payments.length === 1
          ? "one"
          : payments.length === 1
            ? "one-payment"
            : "one-invoice";

  const pairs = buildPairs(mode, invoices, payments).map(({ invoice, payment }) => ({
    key: `${invoice.id}:${payment.id}`,
    invoiceId: invoice.id,
    paymentId: payment.id,
    label: `${invoice.reference} and ${payment.reference}`,
    invoiceRemaining: invoiceRemaining(invoice, state.allocations, state.adjustments).remaining,
    paymentRemaining: paymentRemaining(payment, state.allocations).remaining,
  }));

  function fillRemainders() {
    if (mode === "empty" || mode === "blocked") return;
    const next: Record<string, string> = {};
    if (mode === "one" && pairs[0]) {
      const available = Math.min(pairs[0].invoiceRemaining, pairs[0].paymentRemaining);
      if (available > 0) next[pairs[0].key] = minorToDecimal(available, currency);
    }
    if (mode === "one-payment") {
      let left = pairs[0]?.paymentRemaining ?? 0;
      for (const pair of pairs) {
        const take = Math.min(pair.invoiceRemaining, left);
        if (take > 0) next[pair.key] = minorToDecimal(take, currency);
        left -= take;
      }
    }
    if (mode === "one-invoice") {
      let left = pairs[0]?.invoiceRemaining ?? 0;
      for (const pair of pairs) {
        const take = Math.min(pair.paymentRemaining, left);
        if (take > 0) next[pair.key] = minorToDecimal(take, currency);
        left -= take;
      }
    }
    setAmounts(next);
  }

  function confirm() {
    const drafts: AllocationDraft[] = [];
    const problems: string[] = [];
    for (const pair of pairs) {
      const raw = (amounts[pair.key] ?? "").trim();
      if (!raw) {
        problems.push(`Enter an amount for ${pair.label}.`);
        continue;
      }
      const parsed = parseMoneyToMinor(raw, currency);
      if (!parsed.ok) problems.push(`${pair.label}: ${parsed.error}`);
      else drafts.push({ invoiceId: pair.invoiceId, paymentId: pair.paymentId, amountMinor: parsed.minor });
    }
    if (problems.length) {
      setErrors(problems);
      setStatus("");
      return;
    }
    const result = validateAllocations(drafts, state);
    if (!result.ok) {
      setErrors(result.errors);
      setStatus("");
      return;
    }
    const decidedAt = new Date().toISOString();
    dispatch({
      type: "allocate",
      allocations: drafts.map((draft) => ({
        id: newId(),
        ...draft,
        currency,
        decision: "manual" as const,
        decidedAt,
      })),
    });
    setAmounts({});
    setErrors([]);
    setStatus("Allocation saved in this session. Balances were recalculated.");
  }

  return (
    <section className="sticky bottom-0 z-20 max-h-[48vh] overflow-y-auto border-t border-line bg-surface p-4 md:static md:max-h-none md:rounded-[14px] md:border" aria-labelledby="allocation-heading">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="allocation-heading" className="text-base font-semibold">
          Allocation
        </h2>
        <button type="button" className="min-h-11 rounded-xl border border-line px-3 text-sm font-semibold disabled:opacity-50" onClick={fillRemainders} disabled={mode === "empty" || mode === "blocked"}>
          Fill available remainder
        </button>
      </div>
      <p className="mt-1 text-sm text-secondary">Manual decision only. No match score is calculated.</p>
      {mode === "empty" ? <p className="mt-2 text-sm text-secondary">Select at least one invoice and one payment.</p> : null}
      {mode === "blocked" ? (
        <p className="mt-2 text-sm text-danger">Allocate one payment across several invoices, or several payments to one invoice. A many-to-many split needs more than one step.</p>
      ) : null}
      {pairs.length > 0 ? (
        <div className="mt-3 space-y-3">
          {pairs.map((pair) => (
            <label key={pair.key} className="block text-sm">
              <span className="font-medium">{pair.label}</span>
              <span className="mt-0.5 block text-secondary">
                Invoice remaining <CurrencyAmount minor={pair.invoiceRemaining} currency={currency} locale={locale} /> · Payment remaining{" "}
                <CurrencyAmount minor={pair.paymentRemaining} currency={currency} locale={locale} />
              </span>
              <input
                inputMode="decimal"
                value={amounts[pair.key] ?? ""}
                onChange={(event) => setAmounts((current) => ({ ...current, [pair.key]: event.target.value }))}
                className="mt-1 h-11 w-full rounded-xl border border-line px-3 font-mono text-sm"
              />
            </label>
          ))}
          <button type="button" className="inline-flex min-h-11 items-center rounded-xl bg-primary px-4 text-sm font-semibold text-on-primary" onClick={confirm}>
            Save allocation
          </button>
        </div>
      ) : null}
      {errors.length > 0 ? (
        <ul role="alert" className="mt-3 list-disc space-y-1 pl-5 text-sm text-danger">
          {errors.map((error) => (
            <li key={error}>{error}</li>
          ))}
        </ul>
      ) : null}
      <p role="status" className="mt-2 text-sm" aria-live="polite">
        {status}
      </p>
      <div className="mt-4 border-t border-line pt-3">
        <h3 className="text-sm font-semibold">Allocations in this session</h3>
        {state.allocations.length === 0 ? (
          <p className="mt-1 text-sm text-secondary">No allocations yet.</p>
        ) : (
          <ul className="mt-2 divide-y divide-line">
            {state.allocations.map((allocation) => {
              const invoice = state.invoices.find((item) => item.id === allocation.invoiceId);
              const payment = state.payments.find((item) => item.id === allocation.paymentId);
              return (
                <li key={allocation.id} className="flex flex-wrap items-center justify-between gap-3 py-2 text-sm">
                  <span>
                    {invoice?.reference ?? "Invoice"} ← {payment?.reference ?? "Payment"} ·{" "}
                    <CurrencyAmount minor={allocation.amountMinor} currency={allocation.currency} locale={locale} />
                  </span>
                  <button
                    type="button"
                    className="min-h-11 font-semibold text-primary"
                    onClick={() => {
                      dispatch({ type: "undo-allocation", id: allocation.id });
                      setStatus("Allocation removed. Both remainders were restored.");
                    }}
                  >
                    Undo
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}

function buildPairs(mode: string, invoices: InvoiceRecord[], payments: PaymentRecord[]) {
  const invoice = invoices[0];
  const payment = payments[0];
  if (mode === "one" && invoice && payment) return [{ invoice, payment }];
  if (mode === "one-payment" && payment) return invoices.map((item) => ({ invoice: item, payment }));
  if (mode === "one-invoice" && invoice) return payments.map((item) => ({ invoice, payment: item }));
  return [];
}
