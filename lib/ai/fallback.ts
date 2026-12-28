import { formatMoney } from "@/lib/domain/money";
import type { AiAssistRequest, AiAssistResponse, AiTask } from "@/lib/ai/schema";

const LOCALE = "en-GB";

export function ruleBasedAssist(request: AiAssistRequest): AiAssistResponse {
  const unmatched = request.payments.filter((payment) => payment.remainingMinor > 0);
  const openInvoices = request.invoices.filter((invoice) => invoice.remainingMinor > 0);
  const nameGaps = request.payments.filter((payment) =>
    request.invoices.some(
      (invoice) =>
        invoice.remainingMinor > 0 &&
        invoice.amountMinor === payment.amountMinor &&
        invoice.customer.toLowerCase() !== payment.payer.toLowerCase(),
    ),
  );

  const copy = TASK_COPY[request.task];
  return {
    source: "rule-based",
    task: request.task,
    title: copy.title,
    summary: `${copy.summary} These figures come from the records supplied with the request. No live AI model was called.`,
    findings: [
      `${openInvoices.length} invoice${openInvoices.length === 1 ? "" : "s"} still have a remaining balance.`,
      `${unmatched.length} payment${unmatched.length === 1 ? "" : "s"} still have an unallocated remainder.`,
      nameGaps.length
        ? `${nameGaps.length} payment${nameGaps.length === 1 ? "" : "s"} ${nameGaps.length === 1 ? "shares" : "share"} an amount with an open invoice but ${nameGaps.length === 1 ? "uses" : "use"} a different payer name.`
        : "No amount-matched payer-name differences were found in the supplied records.",
      `Outstanding remainder ${formatMoney(request.metrics.outstandingMinor, request.currency, LOCALE)}. Unallocated remainder ${formatMoney(request.metrics.unallocatedMinor, request.currency, LOCALE)}.`,
    ],
    recommendations: copy.recommendations,
    limitations: [
      "This is a rule-based fallback, not a live AI-generated result.",
      "Monetary values are calculated from the supplied records. The analysis does not invent balances or payments.",
      "Unresolved discrepancies are not classified as confirmed debt without human approval.",
      request.scope === "demo" || request.scope === "guest"
        ? "This analysis used only the labelled Northline Trading sample records."
        : "This analysis used the records supplied with the request.",
    ],
  };
}

const TASK_COPY: Record<AiTask, { title: string; summary: string; recommendations: string[] }> = {
  match: {
    title: "Ambiguous match review",
    summary: "Suggested matches should be checked against reference, amount, date and party name before allocation.",
    recommendations: [
      "Approve exact reference and amount matches first.",
      "Hold name mismatches for review even when the amount agrees.",
      "Reject a suggestion if the payment is a duplicate of an earlier receipt.",
    ],
  },
  reference: {
    title: "Inconsistent payment references",
    summary: "Some receipts may omit or alter the invoice reference. Amount, payer and date can still support a review.",
    recommendations: [
      "Compare the compact reference against open invoices.",
      "Do not allocate on amount alone when more than one invoice has the same remainder.",
    ],
  },
  names: {
    title: "Customer and payer name relationships",
    summary: "A shortened or trading name can still belong to the same customer, but that relationship needs confirmation.",
    recommendations: [
      "Treat related names as review items, not automatic matches.",
      "Ask the customer to confirm the paying account where the names diverge.",
    ],
  },
  discrepancy: {
    title: "Discrepancy explanation",
    summary: "Open remainders, unallocated receipts and missing settlements are different problems and should stay separate.",
    recommendations: [
      "Classify an unpaid invoice only after reviewing the evidence.",
      "Leave unmatched cash as unallocated until a person identifies the invoice.",
    ],
  },
  leakage: {
    title: "Revenue leakage analysis",
    summary: "Leakage signals include duplicate receipts, missing settlements, unallocated cash and invoices with no matching payment.",
    recommendations: [
      "Investigate missing settlements separately from unpaid invoices.",
      "Exclude confirmed duplicates before measuring collections.",
    ],
  },
  recovery: {
    title: "Recovery recommendations",
    summary: "Recovery should start only from balances a person has confirmed as outstanding.",
    recommendations: [
      "Do not treat unresolved discrepancies as confirmed debt.",
      "Prepare follow-up only after the remaining balance is verified.",
    ],
  },
  summary: {
    title: "Financial report summary",
    summary: "The report uses calculated invoiced revenue, payments received, outstanding remainders and unallocated cash.",
    recommendations: [
      "Read reconciliation rate as allocated collections divided by invoiced revenue.",
      "Keep sample or imported records labelled with their source.",
    ],
  },
};
