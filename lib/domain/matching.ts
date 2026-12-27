import type { InvoiceRecord, PaymentRecord, WorkspaceState } from "@/lib/domain/types";
import { addMinor, formatMoney } from "@/lib/domain/money";
import {
  decisionForInvoice,
  decisionForPayment,
  invoiceRemaining,
  paymentRemaining,
} from "@/lib/domain/reconciliation";

export type MatchKind = "exact" | "amount" | "partial" | "combined" | "name" | "review";

export interface MatchSuggestion {
  id: string;
  kind: MatchKind;
  invoiceIds: string[];
  paymentIds: string[];
  amountMinor: number;
  currency: string;
  score: number;
  explanation: string;
  reasons: string[];
}

export interface DuplicateHit {
  paymentId: string;
  duplicateOf: string;
  explanation: string;
}

export interface ReconciliationRun {
  suggestions: MatchSuggestion[];
  duplicates: DuplicateHit[];
  unmatchedPaymentIds: string[];
  outstandingInvoiceIds: string[];
  ranAt: string;
}

const DAY_MS = 86_400_000;

export function runReconciliation(state: WorkspaceState, ranAt = new Date().toISOString()): ReconciliationRun {
  const invoices = state.invoices.filter(
    (invoice) => decisionForInvoice(invoice.id, state.invoiceDecisions)?.classification !== "duplicate",
  );
  const payments = state.payments.filter(
    (payment) => decisionForPayment(payment.id, state.paymentDecisions)?.classification !== "duplicate",
  );
  const duplicates = detectDuplicates(payments);
  const duplicateIds = new Set(duplicates.map((item) => item.paymentId));
  const openPayments = payments.filter((payment) => {
    if (duplicateIds.has(payment.id)) return false;
    return paymentRemaining(payment, state.allocations).remaining > 0;
  });
  const openInvoices = invoices.filter((invoice) => invoiceRemaining(invoice, state.allocations, state.adjustments).remaining > 0);

  const suggestions: MatchSuggestion[] = [];
  const usedPayments = new Set<string>();
  const usedInvoices = new Set<string>();

  for (const payment of openPayments) {
    const combined = combinedSuggestion(payment, openInvoices, state, usedInvoices);
    if (combined) {
      suggestions.push(combined);
      usedPayments.add(payment.id);
      for (const id of combined.invoiceIds) usedInvoices.add(id);
    }
  }

  for (const payment of openPayments) {
    if (usedPayments.has(payment.id)) continue;
    const ranked = openInvoices
      .filter((invoice) => invoice.currency === payment.currency && !usedInvoices.has(invoice.id))
      .map((invoice) => scorePair(invoice, payment, state))
      .filter((item) => item.score >= 0.5)
      .sort((left, right) => right.score - left.score);
    const best = ranked[0];
    if (!best) continue;
    suggestions.push(best);
    usedPayments.add(payment.id);
    if (best.kind !== "partial") usedInvoices.add(best.invoiceIds[0] ?? "");
  }

  const unmatchedPaymentIds = openPayments.filter((payment) => !usedPayments.has(payment.id)).map((payment) => payment.id);
  const outstandingInvoiceIds = openInvoices
    .filter((invoice) => !suggestions.some((suggestion) => suggestion.invoiceIds.includes(invoice.id)))
    .map((invoice) => invoice.id);

  return { suggestions, duplicates, unmatchedPaymentIds, outstandingInvoiceIds, ranAt };
}

export function detectDuplicates(payments: PaymentRecord[]): DuplicateHit[] {
  const hits: DuplicateHit[] = [];
  for (let index = 0; index < payments.length; index += 1) {
    const current = payments[index];
    if (!current) continue;
    for (let earlier = 0; earlier < index; earlier += 1) {
      const prior = payments[earlier];
      if (!prior) continue;
      if (prior.currency !== current.currency || prior.amountMinor !== current.amountMinor) continue;
      const sameDay = prior.date === current.date;
      const samePayer = nameScore(prior.payer, current.payer) >= 0.8;
      const sameRef = referenceScore(prior.reference, current.reference) >= 0.8;
      if (sameDay && samePayer && (sameRef || prior.reference === current.reference)) {
        hits.push({
          paymentId: current.id,
          duplicateOf: prior.id,
          explanation: `${current.reference} matches ${prior.reference}: same payer, amount, currency and date. Review before allocating either line twice.`,
        });
        break;
      }
    }
  }
  return hits;
}

function combinedSuggestion(
  payment: PaymentRecord,
  invoices: InvoiceRecord[],
  state: WorkspaceState,
  usedInvoices: Set<string>,
): MatchSuggestion | null {
  const remaining = paymentRemaining(payment, state.allocations).remaining;
  const candidates = invoices.filter(
    (invoice) =>
      invoice.currency === payment.currency &&
      !usedInvoices.has(invoice.id) &&
      nameScore(invoice.customer, payment.payer) >= 0.6,
  );
  if (candidates.length < 2) return null;

  for (let i = 0; i < candidates.length; i += 1) {
    for (let j = i + 1; j < candidates.length; j += 1) {
      const left = candidates[i];
      const right = candidates[j];
      if (!left || !right) continue;
      const leftRemain = invoiceRemaining(left, state.allocations, state.adjustments).remaining;
      const rightRemain = invoiceRemaining(right, state.allocations, state.adjustments).remaining;
      if (addMinor(leftRemain, rightRemain) !== remaining) continue;
      const dateClose = Math.min(daysBetween(left.date, payment.date), daysBetween(right.date, payment.date)) <= 14;
      if (!dateClose) continue;
      return {
        id: `combined:${payment.id}:${left.id}:${right.id}`,
        kind: "combined",
        invoiceIds: [left.id, right.id],
        paymentIds: [payment.id],
        amountMinor: remaining,
        currency: payment.currency,
        score: 0.86,
        explanation: `${payment.reference} equals the remaining balances on ${left.reference} and ${right.reference}. The payer name is consistent with ${left.customer}.`,
        reasons: [
          "Combined payment covering multiple invoices",
          "Payer and customer names are related",
          "Payment date is close to the invoice dates",
        ],
      };
    }
  }
  return null;
}

function scorePair(invoice: InvoiceRecord, payment: PaymentRecord, state: WorkspaceState): MatchSuggestion {
  const invoiceRemain = invoiceRemaining(invoice, state.allocations, state.adjustments).remaining;
  const paymentRemain = paymentRemaining(payment, state.allocations).remaining;
  const reasons: string[] = [];
  let score = 0;

  const ref = referenceScore(invoice.reference, payment.reference);
  if (ref >= 1) {
    score += 0.4;
    reasons.push("Exact reference match");
  } else if (ref >= 0.8) {
    score += 0.28;
    reasons.push("Payment reference contains the invoice reference");
  }

  if (invoiceRemain === paymentRemain) {
    score += 0.28;
    reasons.push("Amount-based matching: remaining amounts are equal");
  } else if (paymentRemain < invoiceRemain && paymentRemain > 0) {
    score += 0.16;
    reasons.push("Partial payment: the receipt is smaller than the invoice remainder");
  }

  const names = nameScore(invoice.customer, payment.payer);
  if (names >= 0.99) {
    score += 0.18;
    reasons.push("Customer and payer names match");
  } else if (names >= 0.5) {
    score += 0.1;
    reasons.push("Customer and payer names are related");
  }

  const days = daysBetween(invoice.date, payment.date);
  if (days <= 3) {
    score += 0.14;
    reasons.push("Date proximity: payment arrived within three days");
  } else if (days <= 10) {
    score += 0.08;
    reasons.push("Date proximity: payment arrived within ten days");
  }

  const amountMinor = Math.min(invoiceRemain, paymentRemain);
  let kind: MatchKind = "review";
  if (ref >= 1 && invoiceRemain === paymentRemain) kind = "exact";
  else if (invoiceRemain === paymentRemain && names >= 0.5) kind = "amount";
  else if (paymentRemain < invoiceRemain && (ref >= 0.8 || names >= 0.5)) kind = "partial";
  else if (names >= 0.5 && names < 0.99) kind = "name";

  if (kind === "name" || (names > 0 && names < 0.8 && ref < 1)) {
    reasons.push("Name or reference differs, so a person should confirm the relationship");
  }

  return {
    id: `pair:${invoice.id}:${payment.id}`,
    kind,
    invoiceIds: [invoice.id],
    paymentIds: [payment.id],
    amountMinor,
    currency: invoice.currency,
    score: Math.min(score, 0.99),
    explanation: explain(kind, invoice, payment, amountMinor, reasons),
    reasons,
  };
}

function explain(kind: MatchKind, invoice: InvoiceRecord, payment: PaymentRecord, amountMinor: number, reasons: string[]): string {
  const lead =
    kind === "exact"
      ? `${payment.reference} is an exact match for ${invoice.reference}.`
      : kind === "partial"
        ? `${payment.reference} can be applied as a partial payment against ${invoice.reference}.`
        : kind === "name"
          ? `${payment.reference} may belong to ${invoice.reference}, but the names or references need review.`
          : `${payment.reference} is a suggested match for ${invoice.reference}.`;
  return `${lead} Suggested allocation ${formatMoney(amountMinor, invoice.currency, "en-GB")}. ${reasons.join(". ")}.`;
}

export function referenceScore(left: string, right: string): number {
  const a = compact(left);
  const b = compact(right);
  if (!a || !b) return 0;
  if (a === b) return 1;
  if (a.includes(b) || b.includes(a)) return 0.8;
  return 0;
}

export function nameScore(left: string, right: string): number {
  const a = tokens(left);
  const b = tokens(right);
  if (a.length === 0 || b.length === 0) return 0;
  if (a.join(" ") === b.join(" ")) return 1;
  const setB = new Set(b);
  const overlap = a.filter((token) => setB.has(token) || b.some((other) => other.startsWith(token) || token.startsWith(other))).length;
  return overlap / Math.max(a.length, b.length);
}

function tokens(value: string): string[] {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter((token) => token.length > 1);
}

function compact(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "");
}

function daysBetween(left: string, right: string): number {
  const a = Date.parse(`${left}T00:00:00Z`);
  const b = Date.parse(`${right}T00:00:00Z`);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return 999;
  return Math.abs(a - b) / DAY_MS;
}
