import { SAMPLE_LABEL, createSampleWorkspace } from "@/lib/demo/sample";
import { runReconciliation } from "@/lib/domain/matching";
import { formatMoney } from "@/lib/domain/money";
import { invoiceRemaining, paymentRemaining } from "@/lib/domain/reconciliation";
import { container, displayTitle } from "@/lib/layout";

const sample = createSampleWorkspace();
const run = runReconciliation(sample, "2026-11-18T09:00:00.000Z");

export function SampleResults() {
  const exact = run.suggestions.find((item) => item.kind === "exact");
  const partial = run.suggestions.find((item) => item.kind === "partial");
  const unmatched = sample.payments.find((payment) => run.unmatchedPaymentIds.includes(payment.id));
  const outstanding = sample.invoices.find((invoice) => invoice.id === "inv-2402") ?? sample.invoices.find((invoice) => run.outstandingInvoiceIds.includes(invoice.id));
  const review = run.suggestions.find((item) => item.paymentIds.includes("pay-905") || item.kind === "name" || item.kind === "review");

  const rows = [
    {
      title: "Successfully matched payment",
      body: exact ? exact.explanation : "An exact reference and amount match is suggested for approval.",
    },
    {
      title: "Partial payment",
      body: partial
        ? `${partial.explanation} Remaining invoice balance stays visible after the receipt is applied.`
        : "A smaller receipt leaves the unpaid remainder on the invoice.",
    },
    {
      title: "Unallocated transaction",
      body: unmatched
        ? `${unmatched.reference} from ${unmatched.payer} for ${formatMoney(paymentRemaining(unmatched, sample.allocations).remaining, unmatched.currency, "en-GB")} has no matching invoice in the sample ledger.`
        : "Unmatched cash stays unallocated until a person identifies the invoice.",
    },
    {
      title: "Outstanding invoice",
      body: outstanding
        ? `${outstanding.reference} for ${outstanding.customer} still has ${formatMoney(invoiceRemaining(outstanding, sample.allocations, sample.adjustments).remaining, outstanding.currency, "en-GB")} remaining before any allocation is approved. A suggested partial payment does not confirm that remainder as debt.`
        : "An unpaid remainder stays unclassified until a person reviews it.",
    },
    {
      title: "Unresolved discrepancy",
      body: review
        ? review.explanation
        : "A name or reference difference stays in review. It is not treated as confirmed debt without human approval.",
    },
    {
      title: "Duplicate transaction",
      body: run.duplicates[0]?.explanation ?? "A repeated receipt is flagged for review before either line is allocated twice.",
    },
  ];

  return (
    <section className="py-16 md:py-24" aria-labelledby="sample-results-heading">
      <div className={container}>
        <p className="text-sm font-semibold text-primary">Sample reconciliation results</p>
        <h2 id="sample-results-heading" className={`mt-3 ${displayTitle}`}>
          How the platform treats matched, partial and unresolved records
        </h2>
        <p className="mt-4 max-w-3xl text-base leading-7 text-secondary">
          {SAMPLE_LABEL}. These examples come from the public demo ledger for Northline Trading. Amounts are calculated from those sample records.
        </p>
        <div className="mt-10 divide-y divide-line border-y border-line">
          {rows.map((row) => (
            <article key={row.title} className="grid gap-2 py-5 md:grid-cols-[240px_1fr] md:gap-10">
              <h3 className="text-base font-semibold text-ink">{row.title}</h3>
              <p className="text-sm leading-6 text-secondary">{row.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
