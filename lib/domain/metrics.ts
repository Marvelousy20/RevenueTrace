import type { WorkspaceState } from "@/lib/domain/types";
import { addMinor, sumMinor } from "@/lib/domain/money";
import {
  decisionForInvoice,
  decisionForPayment,
  invoiceRemaining,
  paymentRemaining,
  summarizeCurrency,
} from "@/lib/domain/reconciliation";
import { deriveExceptions } from "@/lib/domain/exceptions";

export interface DashboardMetrics {
  currency: string;
  totalInvoicedMinor: number;
  paymentsReceivedMinor: number;
  outstandingMinor: number;
  unallocatedMinor: number;
  allocatedMinor: number;
  reconciliationRate: number;
  discrepancyCount: number;
  invoiceCount: number;
  paymentCount: number;
}

export interface TrendPoint {
  label: string;
  invoicedMinor: number;
  receivedMinor: number;
}

export function dashboardMetrics(state: WorkspaceState, currency: string): DashboardMetrics {
  const invoices = state.invoices.filter(
    (invoice) => invoice.currency === currency && decisionForInvoice(invoice.id, state.invoiceDecisions)?.classification !== "duplicate",
  );
  const payments = state.payments.filter(
    (payment) => payment.currency === currency && decisionForPayment(payment.id, state.paymentDecisions)?.classification !== "duplicate",
  );
  const summary = summarizeCurrency(state, currency);
  const totalInvoicedMinor = invoices.length ? sumMinor(invoices.map((invoice) => invoice.amountMinor)) : 0;
  const paymentsReceivedMinor = payments.length ? sumMinor(payments.map((payment) => payment.amountMinor)) : 0;
  const outstandingMinor = invoices.length
    ? sumMinor(invoices.map((invoice) => invoiceRemaining(invoice, state.allocations, state.adjustments).remaining))
    : 0;
  const unallocatedMinor = payments.length
    ? sumMinor(payments.map((payment) => paymentRemaining(payment, state.allocations).remaining))
    : 0;
  const allocatedMinor = summary.collectionsMinor ?? 0;
  const reconciliationRate = totalInvoicedMinor === 0 ? 0 : Math.round((allocatedMinor / totalInvoicedMinor) * 1000) / 10;
  return {
    currency,
    totalInvoicedMinor,
    paymentsReceivedMinor,
    outstandingMinor,
    unallocatedMinor,
    allocatedMinor,
    reconciliationRate,
    discrepancyCount: deriveExceptions(state).filter((row) => row.currency === currency && row.status !== "excluded").length,
    invoiceCount: invoices.length,
    paymentCount: payments.length,
  };
}

export function revenueTrends(state: WorkspaceState, currency: string): TrendPoint[] {
  const buckets = new Map<string, TrendPoint>();
  for (const invoice of state.invoices.filter((item) => item.currency === currency)) {
    const label = invoice.date.slice(0, 7);
    const current = buckets.get(label) ?? { label, invoicedMinor: 0, receivedMinor: 0 };
    current.invoicedMinor = addMinor(current.invoicedMinor, invoice.amountMinor);
    buckets.set(label, current);
  }
  for (const payment of state.payments.filter((item) => item.currency === currency)) {
    const label = payment.date.slice(0, 7);
    const current = buckets.get(label) ?? { label, invoicedMinor: 0, receivedMinor: 0 };
    current.receivedMinor = addMinor(current.receivedMinor, payment.amountMinor);
    buckets.set(label, current);
  }
  return [...buckets.values()].sort((left, right) => left.label.localeCompare(right.label));
}
