import type { AllocationDraft, WorkspaceState } from "@/lib/domain/types";
import { addMinor } from "@/lib/domain/money";
import {
  adjustmentsOnInvoice,
  allocatedFromPayment,
  allocatedToInvoice,
  decisionForInvoice,
  decisionForPayment,
  invoiceRemaining,
  paymentRemaining,
} from "@/lib/domain/reconciliation";

export function validateAllocations(
  drafts: AllocationDraft[],
  state: Pick<WorkspaceState, "invoices" | "payments" | "allocations" | "adjustments" | "invoiceDecisions" | "paymentDecisions">,
): { ok: true } | { ok: false; errors: string[] } {
  const errors: string[] = [];
  if (drafts.length === 0) errors.push("Enter an allocation amount.");

  const invoiceIds = [...new Set(drafts.map((draft) => draft.invoiceId))];
  const paymentIds = [...new Set(drafts.map((draft) => draft.paymentId))];
  if (invoiceIds.length > 1 && paymentIds.length > 1) {
    errors.push(
      "Allocate one payment across several invoices, or several payments to one invoice. A many-to-many split needs more than one step.",
    );
  }

  const pairs = new Set<string>();
  for (const draft of drafts) {
    const pair = `${draft.invoiceId}:${draft.paymentId}`;
    if (pairs.has(pair)) errors.push("Each invoice and payment pair can be entered once in this allocation.");
    pairs.add(pair);
    if (!Number.isSafeInteger(draft.amountMinor) || draft.amountMinor <= 0) {
      errors.push("Each allocation must be a positive amount.");
    }
    if (state.allocations.some((allocation) => allocation.invoiceId === draft.invoiceId && allocation.paymentId === draft.paymentId)) {
      errors.push("That invoice and payment are already allocated. Undo the existing allocation before entering another.");
    }
  }

  const invoices = invoiceIds.map((id) => state.invoices.find((invoice) => invoice.id === id));
  const payments = paymentIds.map((id) => state.payments.find((payment) => payment.id === id));
  if (invoices.some((invoice) => !invoice) || payments.some((payment) => !payment)) {
    errors.push("Select records that are still in this workspace.");
  }

  const presentInvoices = invoices.filter((invoice): invoice is NonNullable<typeof invoice> => Boolean(invoice));
  const presentPayments = payments.filter((payment): payment is NonNullable<typeof payment> => Boolean(payment));
  const currencies = new Set([...presentInvoices.map((invoice) => invoice.currency), ...presentPayments.map((payment) => payment.currency)]);
  if (currencies.size > 1) {
    errors.push("Allocations stay inside one currency. Convert or match records that share a currency code.");
  }

  for (const invoice of presentInvoices) {
    if (decisionForInvoice(invoice.id, state.invoiceDecisions)?.classification === "duplicate") {
      errors.push(`${invoice.reference} is marked as a duplicate and is excluded from matching.`);
    }
  }
  for (const payment of presentPayments) {
    if (decisionForPayment(payment.id, state.paymentDecisions)?.classification === "duplicate") {
      errors.push(`${payment.reference} is marked as a duplicate and is excluded from matching.`);
    }
  }

  if (errors.length > 0) return { ok: false, errors: unique(errors) };

  for (const invoice of presentInvoices) {
    const requested = sumDrafts(drafts.filter((draft) => draft.invoiceId === invoice.id));
    const { remaining } = invoiceRemaining(invoice, state.allocations, state.adjustments);
    if (requested > remaining) {
      errors.push(`${invoice.reference} would be allocated above its remaining balance.`);
    }
  }
  for (const payment of presentPayments) {
    const requested = sumDrafts(drafts.filter((draft) => draft.paymentId === payment.id));
    const { remaining } = paymentRemaining(payment, state.allocations);
    if (requested > remaining) {
      errors.push(`${payment.reference} would be allocated above the amount still unapplied.`);
    }
  }

  return errors.length ? { ok: false, errors: unique(errors) } : { ok: true };
}

function sumDrafts(drafts: AllocationDraft[]): number {
  return drafts.reduce((total, draft) => addMinor(total, draft.amountMinor), 0);
}

function unique(values: string[]): string[] {
  return [...new Set(values)];
}

export function invoiceCapacity(
  invoiceId: string,
  state: Pick<WorkspaceState, "invoices" | "allocations" | "adjustments">,
): number {
  const invoice = state.invoices.find((record) => record.id === invoiceId);
  if (!invoice) return 0;
  return invoiceRemaining(invoice, state.allocations, state.adjustments).remaining;
}

export function paymentCapacity(
  paymentId: string,
  state: Pick<WorkspaceState, "payments" | "allocations">,
): number {
  const payment = state.payments.find((record) => record.id === paymentId);
  if (!payment) return 0;
  return paymentRemaining(payment, state.allocations).remaining;
}

export function usedOnInvoice(invoiceId: string, state: Pick<WorkspaceState, "allocations" | "adjustments">): number {
  return addMinor(allocatedToInvoice(invoiceId, state.allocations), adjustmentsOnInvoice(invoiceId, state.adjustments));
}

export function usedOnPayment(paymentId: string, state: Pick<WorkspaceState, "allocations">): number {
  return allocatedFromPayment(paymentId, state.allocations);
}
