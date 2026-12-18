import type { WorkspaceState } from "@/lib/domain/types";
import {
  decisionForInvoice,
  decisionForPayment,
  invoiceRemaining,
  paymentRemaining,
  selectPopulation,
} from "@/lib/domain/reconciliation";
import type { RecordFilter } from "@/lib/domain/types";

export type ExceptionCategory =
  | "unpaid_invoice"
  | "unallocated_payment"
  | "duplicate_record"
  | "missing_settlement"
  | "approved_adjustment"
  | "unresolved_discrepancy"
  | "disputed_balance";

export type ExceptionStatus = "open" | "marked_for_review" | "classified" | "excluded";

export interface ExceptionRow {
  id: string;
  category: ExceptionCategory;
  sourceLabel: string;
  sourceDetail: string;
  reason: string;
  amountMinor: number;
  currency: string;
  status: ExceptionStatus;
  nextAction: string;
  recordType: "invoice" | "payment" | "adjustment" | "missing_settlement";
  recordId: string;
}

export const exceptionCategoryLabels: Record<ExceptionCategory, string> = {
  unpaid_invoice: "Unpaid invoice",
  unallocated_payment: "Unallocated payment",
  duplicate_record: "Duplicate record",
  missing_settlement: "Missing settlement",
  approved_adjustment: "Approved adjustment",
  unresolved_discrepancy: "Unresolved discrepancy",
  disputed_balance: "Disputed balance",
};

export function deriveExceptions(state: WorkspaceState, filter: RecordFilter = {}): ExceptionRow[] {
  const population = selectPopulation(state, filter);
  const rows: ExceptionRow[] = [];

  for (const invoice of population.invoices) {
    const decision = decisionForInvoice(invoice.id, state.invoiceDecisions);
    const remaining = invoiceRemaining(invoice, population.allocations, population.adjustments).remaining;
    const source = `${invoice.kind === "sale" ? "Sales record" : "Invoice"} ${invoice.reference}`;
    const detail = `${invoice.customer} · ${invoice.date} · ${invoice.sourceLabel}`;

    if (decision?.classification === "duplicate") {
      rows.push({
        id: `invoice-${invoice.id}`,
        category: "duplicate_record",
        sourceLabel: source,
        sourceDetail: detail,
        reason: decision.reason,
        amountMinor: invoice.amountMinor,
        currency: invoice.currency,
        status: "excluded",
        nextAction: "Excluded from gross sales, outstanding and recovery.",
        recordType: "invoice",
        recordId: invoice.id,
      });
      continue;
    }

    if (decision?.classification === "unresolved" && remaining > 0) {
      rows.push(invoiceRow(invoice.id, "unresolved_discrepancy", source, detail, decision.reason, remaining, invoice.currency, "classified", "Keep this in review. It is not confirmed debt and is excluded from recovery."));
      continue;
    }
    if (decision?.classification === "disputed" && remaining > 0) {
      rows.push(invoiceRow(invoice.id, "disputed_balance", source, detail, decision.reason, remaining, invoice.currency, "classified", "Excluded from recovery until the dispute is resolved and the balance is confirmed."));
      continue;
    }
    if (remaining > 0 && decision?.classification === "review") {
      rows.push(invoiceRow(invoice.id, "unpaid_invoice", source, detail, decision.reason, remaining, invoice.currency, "marked_for_review", "Finish the review before classifying the balance as confirmed outstanding."));
      continue;
    }
    if (remaining > 0 && decision?.classification === "confirmed_outstanding") {
      rows.push(invoiceRow(invoice.id, "unpaid_invoice", source, detail, decision.reason, remaining, invoice.currency, "classified", "Eligible for a recovery draft. Matching a later receipt will reduce this balance."));
      continue;
    }
    if (remaining > 0) {
      rows.push(invoiceRow(invoice.id, "unpaid_invoice", source, detail, "No classification recorded. This open balance is not confirmed debt.", remaining, invoice.currency, "open", "Match a payment or classify the balance after reviewing the evidence."));
    }
  }

  for (const payment of population.payments) {
    const decision = decisionForPayment(payment.id, state.paymentDecisions);
    const remaining = paymentRemaining(payment, population.allocations).remaining;
    const source = `${channelLabel(payment.channel)} ${payment.reference}`;
    const detail = `${payment.payer} · ${payment.date} · ${payment.origin === "new_cash" ? "New cash" : "Prior receipt"}`;

    if (decision?.classification === "duplicate") {
      rows.push({
        id: `payment-${payment.id}`,
        category: "duplicate_record",
        sourceLabel: source,
        sourceDetail: detail,
        reason: decision.reason,
        amountMinor: payment.amountMinor,
        currency: payment.currency,
        status: "excluded",
        nextAction: "Excluded from receipts and from recovery.",
        recordType: "payment",
        recordId: payment.id,
      });
      continue;
    }
    if (decision?.classification === "disputed" && remaining > 0) {
      rows.push(paymentRow(payment.id, "disputed_balance", source, detail, decision.reason, remaining, payment.currency, "classified", "Do not treat this receipt as verified new recovery while it is disputed."));
      continue;
    }
    if (remaining > 0 && decision?.classification === "review") {
      rows.push(paymentRow(payment.id, "unallocated_payment", source, detail, decision.reason, remaining, payment.currency, "marked_for_review", "Review the payer, reference and amount before allocating it."));
      continue;
    }
    if (remaining > 0) {
      rows.push(paymentRow(payment.id, "unallocated_payment", source, detail, "Received and not fully applied to a record.", remaining, payment.currency, "open", "Allocate it to invoices that share its currency. This is not an amount still owed."));
    }
  }

  for (const adjustment of population.adjustments) {
    const invoice = state.invoices.find((record) => record.id === adjustment.invoiceId);
    rows.push({
      id: `adjustment-${adjustment.id}`,
      category: "approved_adjustment",
      sourceLabel: invoice ? `Adjustment on ${invoice.reference}` : "Approved adjustment",
      sourceDetail: invoice ? `${invoice.customer} · ${adjustment.date}` : adjustment.date,
      reason: adjustment.reason,
      amountMinor: adjustment.amountMinor,
      currency: adjustment.currency,
      status: "classified",
      nextAction: "Documented adjustment. It reduces the collectible balance and is not recoverable.",
      recordType: "adjustment",
      recordId: adjustment.id,
    });
  }

  for (const missing of population.missingSettlements) {
    rows.push({
      id: `missing-${missing.id}`,
      category: "missing_settlement",
      sourceLabel: `Expected settlement · ${missing.channel}`,
      sourceDetail: `${missing.date}${missing.branch ? ` · ${missing.branch}` : ""}`,
      reason: missing.reason,
      amountMinor: missing.amountMinor,
      currency: missing.currency,
      status: "open",
      nextAction: "Compare it with bank or gateway records. Do not classify this note as confirmed debt.",
      recordType: "missing_settlement",
      recordId: missing.id,
    });
  }

  return rows.sort((left, right) => left.sourceLabel.localeCompare(right.sourceLabel));
}

function invoiceRow(
  id: string,
  category: ExceptionCategory,
  sourceLabel: string,
  sourceDetail: string,
  reason: string,
  amountMinor: number,
  currency: string,
  status: ExceptionStatus,
  nextAction: string,
): ExceptionRow {
  return {
    id: `invoice-${id}`,
    category,
    sourceLabel,
    sourceDetail,
    reason,
    amountMinor,
    currency,
    status,
    nextAction,
    recordType: "invoice",
    recordId: id,
  };
}

function paymentRow(
  id: string,
  category: ExceptionCategory,
  sourceLabel: string,
  sourceDetail: string,
  reason: string,
  amountMinor: number,
  currency: string,
  status: ExceptionStatus,
  nextAction: string,
): ExceptionRow {
  return {
    id: `payment-${id}`,
    category,
    sourceLabel,
    sourceDetail,
    reason,
    amountMinor,
    currency,
    status,
    nextAction,
    recordType: "payment",
    recordId: id,
  };
}

function channelLabel(channel: WorkspaceState["payments"][number]["channel"]): string {
  if (channel === "bank") return "Bank transaction";
  if (channel === "gateway") return "Gateway settlement";
  return "Receipt";
}
