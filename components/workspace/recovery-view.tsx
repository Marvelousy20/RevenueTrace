"use client";

import { useState } from "react";
import { useWorkspace } from "@/components/workspace/workspace-app";
import { CurrencyAmount } from "@/components/ui/currency-amount";
import { EmptyState } from "@/components/ui/empty-state";
import { Notice, PageHeader } from "@/components/ui/page-header";
import { defaultRecoveryDraft } from "@/lib/domain/recovery-draft";
import { decisionForInvoice, invoiceRemaining, orderedCurrencies, summarizeCurrency } from "@/lib/domain/reconciliation";
import Link from "next/link";

export function RecoveryView() {
  const { state, dispatch } = useWorkspace();
  const profile = state.profile;
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [status, setStatus] = useState("");

  if (!profile) return null;

  const eligible = state.invoices.filter((invoice) => {
    const decision = decisionForInvoice(invoice.id, state.invoiceDecisions);
    const remaining = invoiceRemaining(invoice, state.allocations, state.adjustments).remaining;
    return decision?.classification === "confirmed_outstanding" && remaining > 0;
  });
  const excluded = {
    disputed: state.invoiceDecisions.filter((decision) => decision.classification === "disputed").length,
    unresolved: state.invoiceDecisions.filter((decision) => decision.classification === "unresolved").length,
    unclassified: state.invoices.filter((invoice) => {
      const decision = decisionForInvoice(invoice.id, state.invoiceDecisions);
      const remaining = invoiceRemaining(invoice, state.allocations, state.adjustments).remaining;
      return remaining > 0 && (!decision || decision.classification === "review");
    }).length,
  };
  const selected = eligible.find((invoice) => invoice.id === selectedId) ?? null;
  const currencies = orderedCurrencies(state, profile.reportingCurrency);

  function choose(id: string) {
    const invoice = state.invoices.find((item) => item.id === id);
    if (!invoice || !profile) return;
    const remaining = invoiceRemaining(invoice, state.allocations, state.adjustments).remaining;
    setSelectedId(id);
    setText(state.drafts[id] ?? defaultRecoveryDraft(invoice, remaining, profile));
    setStatus("");
  }

  async function copyDraft() {
    if (!text.trim()) {
      setStatus("Write the draft before copying it.");
      return;
    }
    if (selected) dispatch({ type: "save-draft", invoiceId: selected.id, text });
    try {
      await navigator.clipboard.writeText(text);
      setStatus("Copied to the clipboard. The draft was not sent.");
    } catch {
      setStatus("Clipboard access was blocked. Select the draft and copy it manually. Nothing was sent.");
    }
  }

  return (
    <div>
      <PageHeader title="Recovery" lede="Draft a statement only for a balance you have classified as confirmed outstanding. Disputed, unresolved and unclassified amounts stay off this list." />
      <Notice>Copy keeps the text on this device. Reconvvia does not email the customer, create a payment link, or escalate a balance.</Notice>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <Aside label="Disputed" value={String(excluded.disputed)} />
        <Aside label="Unresolved" value={String(excluded.unresolved)} />
        <Aside label="Unclassified or in review" value={String(excluded.unclassified)} />
      </div>
      {currencies.length > 0 ? (
        <ul className="mt-4 space-y-1 text-sm text-secondary">
          {currencies.map((currency) => {
            const summary = summarizeCurrency(state, currency);
            return (
              <li key={currency}>
                Verified new recovery in {currency}:{" "}
                {summary.newRecoveryMinor === null ? "None recorded" : <CurrencyAmount minor={summary.newRecoveryMinor} currency={currency} locale={profile.locale} />}
                . Prior-receipt allocations are excluded from that figure.
              </li>
            );
          })}
        </ul>
      ) : null}
      {eligible.length === 0 ? (
        <div className="mt-4">
          <EmptyState
            title="No confirmed outstanding balance is eligible."
            body="Classify an unpaid remainder as confirmed outstanding before drafting a follow-up."
            action={
              <Link href="/workspace/discrepancies" className="inline-flex min-h-11 items-center rounded-xl border border-line px-4 text-sm font-semibold">
                Review exceptions
              </Link>
            }
          />
        </div>
      ) : (
        <div className="mt-4 grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
          <ul className="divide-y divide-line rounded-[14px] border border-line bg-surface">
            {eligible.map((invoice) => {
              const remaining = invoiceRemaining(invoice, state.allocations, state.adjustments).remaining;
              return (
                <li key={invoice.id}>
                  <button type="button" className="flex min-h-16 w-full items-center justify-between gap-3 px-4 py-3 text-left" onClick={() => choose(invoice.id)} aria-pressed={selectedId === invoice.id}>
                    <span>
                      <span className="block text-sm font-semibold">{invoice.reference}</span>
                      <span className="block text-xs text-secondary">{invoice.customer}</span>
                    </span>
                    <CurrencyAmount minor={remaining} currency={invoice.currency} locale={profile.locale} />
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="rounded-[14px] border border-line bg-surface p-4">
            {selected ? (
              <>
                <label className="block text-sm font-medium" htmlFor="recovery-draft">
                  Statement draft
                  <textarea id="recovery-draft" value={text} onChange={(event) => setText(event.target.value)} rows={14} className="mt-1.5 w-full rounded-xl border border-line px-3 py-2 text-sm leading-6" />
                </label>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button type="button" className="min-h-11 rounded-xl bg-primary px-4 text-sm font-semibold text-on-primary" onClick={() => { dispatch({ type: "save-draft", invoiceId: selected.id, text }); setStatus("Draft kept in this session. It was not sent."); }}>
                    Keep draft in this session
                  </button>
                  <button type="button" className="min-h-11 rounded-xl border border-line px-4 text-sm font-semibold" onClick={copyDraft}>
                    Copy draft
                  </button>
                </div>
              </>
            ) : (
              <p className="text-sm text-secondary">Select a confirmed balance to edit its draft.</p>
            )}
            <p role="status" className="mt-3 text-sm" aria-live="polite">{status}</p>
          </div>
        </div>
      )}
    </div>
  );
}

function Aside({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[14px] border border-line bg-surface px-4 py-3">
      <p className="text-xs text-secondary">{label}</p>
      <p className="font-mono text-lg">{value}</p>
      <p className="text-xs text-secondary">Excluded from drafts</p>
    </div>
  );
}
