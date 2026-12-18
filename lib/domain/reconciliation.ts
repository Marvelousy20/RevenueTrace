import type {
  AdjustmentRecord,
  AllocationRecord,
  InvoiceDecision,
  InvoiceRecord,
  MissingSettlement,
  PaymentDecision,
  PaymentRecord,
  RecordFilter,
} from "@/lib/domain/types";
import { addMinor, subtractMinor, sumMinor } from "@/lib/domain/money";

export interface Ledger {
  invoices: InvoiceRecord[];
  payments: PaymentRecord[];
  allocations: AllocationRecord[];
  adjustments: AdjustmentRecord[];
  invoiceDecisions: InvoiceDecision[];
  paymentDecisions: PaymentDecision[];
  missingSettlements: MissingSettlement[];
}

export interface Population {
  invoices: InvoiceRecord[];
  payments: PaymentRecord[];
  allocations: AllocationRecord[];
  adjustments: AdjustmentRecord[];
  missingSettlements: MissingSettlement[];
}

export type FigureState = "unknown" | "none" | "amount";

export interface CurrencySummary {
  currency: string;
  grossMinor: number | null;
  collectionsMinor: number | null;
  adjustmentsMinor: number | null;
  adjustmentsState: FigureState;
  confirmedOutstandingMinor: number | null;
  confirmedState: FigureState;
  unallocatedMinor: number | null;
  unresolvedMinor: number | null;
  unresolvedState: FigureState;
  disputedMinor: number;
  inReviewMinor: number;
  unclassifiedUnpaidMinor: number;
  newRecoveryMinor: number | null;
  newRecoveryState: FigureState;
  priorAllocationMinor: number;
  netSalesMinor: number | null;
  gapMinor: number | null;
  bridgeDifferenceMinor: number | null;
  invoiceCount: number;
  paymentCount: number;
  integrityWarning: boolean;
}

export function inFilter(date: string, branch: string, filter: RecordFilter): boolean {
  if (filter.from && date < filter.from) return false;
  if (filter.to && date > filter.to) return false;
  if (!filter.branch || filter.branch === "all") return true;
  if (filter.branch === "unassigned") return branch.trim() === "";
  return branch === filter.branch;
}

export function selectPopulation(ledger: Ledger, filter: RecordFilter = {}): Population {
  const invoices = ledger.invoices.filter((record) => inFilter(record.date, record.branch, filter));
  const payments = ledger.payments.filter((record) => inFilter(record.date, record.branch, filter));
  const invoiceIds = new Set(invoices.map((record) => record.id));
  const paymentIds = new Set(payments.map((record) => record.id));
  return {
    invoices,
    payments,
    allocations: ledger.allocations.filter(
      (record) => invoiceIds.has(record.invoiceId) && paymentIds.has(record.paymentId),
    ),
    adjustments: ledger.adjustments.filter((record) => invoiceIds.has(record.invoiceId)),
    missingSettlements: ledger.missingSettlements.filter((record) =>
      inFilter(record.date, record.branch, filter),
    ),
  };
}

export function decisionForInvoice(
  invoiceId: string,
  decisions: InvoiceDecision[],
): InvoiceDecision | undefined {
  return decisions.find((decision) => decision.invoiceId === invoiceId);
}

export function decisionForPayment(
  paymentId: string,
  decisions: PaymentDecision[],
): PaymentDecision | undefined {
  return decisions.find((decision) => decision.paymentId === paymentId);
}

export function isDuplicateInvoice(invoiceId: string, decisions: InvoiceDecision[]): boolean {
  return decisionForInvoice(invoiceId, decisions)?.classification === "duplicate";
}

export function isDuplicatePayment(paymentId: string, decisions: PaymentDecision[]): boolean {
  return decisionForPayment(paymentId, decisions)?.classification === "duplicate";
}

export function allocatedToInvoice(
  invoiceId: string,
  allocations: AllocationRecord[],
  currency?: string,
): number {
  return sumMinor(
    allocations
      .filter((allocation) => allocation.invoiceId === invoiceId && (!currency || allocation.currency === currency))
      .map((allocation) => allocation.amountMinor),
  );
}

export function allocatedFromPayment(paymentId: string, allocations: AllocationRecord[]): number {
  return sumMinor(
    allocations.filter((allocation) => allocation.paymentId === paymentId).map((allocation) => allocation.amountMinor),
  );
}

export function adjustmentsOnInvoice(invoiceId: string, adjustments: AdjustmentRecord[]): number {
  return sumMinor(
    adjustments.filter((adjustment) => adjustment.invoiceId === invoiceId).map((adjustment) => adjustment.amountMinor),
  );
}

export function invoiceRemaining(
  invoice: InvoiceRecord,
  allocations: AllocationRecord[],
  adjustments: AdjustmentRecord[],
): { remaining: number; clamped: boolean } {
  const used = addMinor(
    allocatedToInvoice(invoice.id, allocations, invoice.currency),
    adjustmentsOnInvoice(invoice.id, adjustments),
  );
  const raw = subtractMinor(invoice.amountMinor, used);
  if (raw < 0) return { remaining: 0, clamped: true };
  return { remaining: raw, clamped: false };
}

export function paymentRemaining(
  payment: PaymentRecord,
  allocations: AllocationRecord[],
): { remaining: number; clamped: boolean } {
  const raw = subtractMinor(payment.amountMinor, allocatedFromPayment(payment.id, allocations));
  if (raw < 0) return { remaining: 0, clamped: true };
  return { remaining: raw, clamped: false };
}

export function currenciesIn(ledger: Ledger, filter: RecordFilter = {}): string[] {
  const population = selectPopulation(ledger, filter);
  const codes = new Set<string>();
  for (const record of population.invoices) codes.add(record.currency);
  for (const record of population.payments) codes.add(record.currency);
  for (const record of population.adjustments) codes.add(record.currency);
  for (const record of population.missingSettlements) codes.add(record.currency);
  return [...codes].sort();
}

export function summarizeCurrency(
  ledger: Ledger,
  currency: string,
  filter: RecordFilter = {},
): CurrencySummary {
  const population = selectPopulation(ledger, filter);
  const activeInvoices = population.invoices.filter(
    (invoice) => invoice.currency === currency && !isDuplicateInvoice(invoice.id, ledger.invoiceDecisions),
  );
  const activePayments = population.payments.filter(
    (payment) => payment.currency === currency && !isDuplicatePayment(payment.id, ledger.paymentDecisions),
  );
  const activeIds = new Set(activeInvoices.map((invoice) => invoice.id));
  const activePaymentIds = new Set(activePayments.map((payment) => payment.id));
  const allocations = population.allocations.filter(
    (allocation) =>
      allocation.currency === currency &&
      activeIds.has(allocation.invoiceId) &&
      activePaymentIds.has(allocation.paymentId),
  );
  const adjustments = population.adjustments.filter(
    (adjustment) => adjustment.currency === currency && activeIds.has(adjustment.invoiceId),
  );

  let integrityWarning = false;
  const remainders = new Map<string, number>();
  for (const invoice of activeInvoices) {
    const result = invoiceRemaining(invoice, allocations, adjustments);
    if (result.clamped) integrityWarning = true;
    remainders.set(invoice.id, result.remaining);
  }

  const grossMinor = activeInvoices.length ? sumMinor(activeInvoices.map((invoice) => invoice.amountMinor)) : null;
  const collectionsMinor = activePayments.length || allocations.length ? sumMinor(allocations.map((allocation) => allocation.amountMinor)) : null;
  const adjustmentsMinor = adjustments.length ? sumMinor(adjustments.map((adjustment) => adjustment.amountMinor)) : null;

  let confirmed = 0;
  let unresolved = 0;
  let disputed = 0;
  let inReview = 0;
  let unclassified = 0;
  let openUnclassified = 0;

  for (const invoice of activeInvoices) {
    const remaining = remainders.get(invoice.id) ?? 0;
    if (remaining === 0) continue;
    const classification = decisionForInvoice(invoice.id, ledger.invoiceDecisions)?.classification;
    if (classification === "confirmed_outstanding") confirmed = addMinor(confirmed, remaining);
    else if (classification === "unresolved") unresolved = addMinor(unresolved, remaining);
    else if (classification === "disputed") disputed = addMinor(disputed, remaining);
    else if (classification === "review") {
      inReview = addMinor(inReview, remaining);
      openUnclassified = addMinor(openUnclassified, remaining);
    } else {
      unclassified = addMinor(unclassified, remaining);
      openUnclassified = addMinor(openUnclassified, remaining);
    }
  }

  const unallocatedMinor = activePayments.length
    ? sumMinor(
        activePayments.map((payment) => {
          const result = paymentRemaining(payment, allocations);
          if (result.clamped) integrityWarning = true;
          return result.remaining;
        }),
      )
    : null;

  const newCashPayments = activePayments.filter((payment) => payment.origin === "new_cash");
  const newRecoveryMinor = newCashPayments.length
    ? sumMinor(
        allocations
          .filter((allocation) => newCashPayments.some((payment) => payment.id === allocation.paymentId))
          .map((allocation) => allocation.amountMinor),
      )
    : null;
  const priorAllocationMinor = sumMinor(
    allocations
      .filter((allocation) =>
        activePayments.some((payment) => payment.id === allocation.paymentId && payment.origin === "prior_receipt"),
      )
      .map((allocation) => allocation.amountMinor),
  );

  const confirmedState: FigureState = !activeInvoices.length
    ? "unknown"
    : openUnclassified > 0 && confirmed === 0
      ? "unknown"
      : "amount";
  const unresolvedState: FigureState = !activeInvoices.length ? "unknown" : unresolved === 0 ? "none" : "amount";
  const adjustmentsState: FigureState = !activeInvoices.length ? "unknown" : adjustmentsMinor === null ? "none" : "amount";

  const invoiceRemainder = addMinor(
    addMinor(addMinor(confirmed, unresolved), addMinor(disputed, inReview)),
    unclassified,
  );
  const bridgeDifferenceMinor =
    grossMinor === null || collectionsMinor === null
      ? null
      : subtractMinor(
          subtractMinor(subtractMinor(grossMinor, collectionsMinor), adjustmentsMinor ?? 0),
          invoiceRemainder,
        );

  const netSalesMinor =
    grossMinor === null ? null : subtractMinor(grossMinor, adjustmentsMinor ?? 0);
  const gapMinor =
    grossMinor === null || collectionsMinor === null ? null : subtractMinor(grossMinor, collectionsMinor);

  return {
    currency,
    grossMinor,
    collectionsMinor,
    adjustmentsMinor,
    adjustmentsState,
    confirmedOutstandingMinor: confirmedState === "amount" ? confirmed : null,
    confirmedState,
    unallocatedMinor,
    unresolvedMinor: unresolvedState === "unknown" ? null : unresolved,
    unresolvedState,
    disputedMinor: disputed,
    inReviewMinor: inReview,
    unclassifiedUnpaidMinor: unclassified,
    newRecoveryMinor,
    newRecoveryState: newCashPayments.length ? "amount" : activePayments.length ? "none" : "unknown",
    priorAllocationMinor,
    netSalesMinor,
    gapMinor,
    bridgeDifferenceMinor,
    invoiceCount: activeInvoices.length,
    paymentCount: activePayments.length,
    integrityWarning,
  };
}

export function orderedCurrencies(
  ledger: Ledger,
  reportingCurrency: string | undefined,
  filter: RecordFilter = {},
): string[] {
  const present = currenciesIn(ledger, filter);
  if (reportingCurrency && present.includes(reportingCurrency)) {
    return [reportingCurrency, ...present.filter((code) => code !== reportingCurrency)];
  }
  return present;
}
