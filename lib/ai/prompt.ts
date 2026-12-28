import { formatMoney } from "@/lib/domain/money";
import type { AiAssistRequest } from "@/lib/ai/schema";

const LOCALE = "en-GB";

export function buildModelPayload(request: AiAssistRequest) {
  return {
    scope: request.scope,
    task: request.task,
    currency: request.currency,
    sampleRecordsOnly: request.scope === "demo" || request.scope === "guest",
    invoices: request.invoices.map((invoice) => ({
      ...invoice,
      amount: formatMoney(invoice.amountMinor, request.currency, LOCALE),
      remaining: formatMoney(invoice.remainingMinor, request.currency, LOCALE),
    })),
    payments: request.payments.map((payment) => ({
      ...payment,
      amount: formatMoney(payment.amountMinor, request.currency, LOCALE),
      remaining: formatMoney(payment.remainingMinor, request.currency, LOCALE),
    })),
    metrics: {
      ...request.metrics,
      totalInvoiced: formatMoney(request.metrics.totalInvoicedMinor, request.currency, LOCALE),
      paymentsReceived: formatMoney(request.metrics.paymentsReceivedMinor, request.currency, LOCALE),
      outstanding: formatMoney(request.metrics.outstandingMinor, request.currency, LOCALE),
      unallocated: formatMoney(request.metrics.unallocatedMinor, request.currency, LOCALE),
    },
  };
}

export const MODEL_SYSTEM_PROMPT =
  "You assist revenue reconciliation. Use only the supplied records and metrics. Never invent invoices, payments, balances or amounts. Quote every monetary value as a readable currency amount such as USD 1,450.00. Do not mention minor units. Do not classify unresolved discrepancies as confirmed debt. If the request is a public demo or guest workspace, treat every record as labelled sample data. Return JSON with title, summary, findings, recommendations and limitations.";
