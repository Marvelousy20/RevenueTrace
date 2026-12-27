import { SAMPLE_LABEL, createSampleWorkspace } from "@/lib/demo/sample";
import { runReconciliation } from "@/lib/domain/matching";
import { formatMoney } from "@/lib/domain/money";
import { invoiceRemaining, paymentRemaining } from "@/lib/domain/reconciliation";

const sample = createSampleWorkspace();
const run = runReconciliation(sample, "2026-11-18T09:00:00.000Z");

export function SampleResults() {
  const exact = run.suggestions.find((item) => item.kind === "exact");
  const partial = run.suggestions.find((item) => item.kind === "partial");
  const unmatched = sample.payments.find((payment) => run.unmatchedPaymentIds.includes(payment.id));
  const outstanding = sample.invoices.find((invoice) => invoice.id === "inv-2402") ?? sample.invoices.find((invoice) => run.outstandingInvoiceIds.includes(invoice.id));
  const review = run.suggestions.find((item) => item.paymentIds.includes("pay-905") || item.kind === "name" || item.kind === "review");

  return (
    <section className="border-t border-line bg-surface py-12 md:py-14" aria-labelledby="sample-results-heading">
      <div className="mx-auto w-full max-w-[1240px] px-5 md:px-8 lg:px-12">
        <p className="text-sm font-semibold text-primary">Sample reconciliation results</p>
        <h2 id="sample-results-heading" className="mt-2 font-display text-3xl font-semibold tracking-[-0.02em] md:text-4xl">
          How the platform treats matched, partial and unresolved records
        </h2>
        <p className="mt-3 max-w-3xl text-base leading-7 text-secondary">
          {SAMPLE_LABEL}. These examples come from the public demo ledger for Northline Trading. Amounts are calculated from those sample records.
        </p>
        <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <ResultCard
            title="Successfully matched payment"
            body={exact ? exact.explanation : "An exact reference and amount match is suggested for approval."}
          />
          <ResultCard
            title="Partial payment"
            body={
              partial
                ? `${partial.explanation} Remaining invoice balance stays visible after the receipt is applied.`
                : "A smaller receipt leaves the unpaid remainder on the invoice."
            }
          />
          <ResultCard
            title="Unallocated transaction"
            body={
              unmatched
                ? `${unmatched.reference} from ${unmatched.payer} for ${formatMoney(paymentRemaining(unmatched, sample.allocations).remaining, unmatched.currency, "en-GB")} has no matching invoice in the sample ledger.`
                : "Unmatched cash stays unallocated until a person identifies the invoice."
            }
          />
          <ResultCard
            title="Outstanding invoice"
            body={
              outstanding
                ? `${outstanding.reference} for ${outstanding.customer} still has ${formatMoney(invoiceRemaining(outstanding, sample.allocations, sample.adjustments).remaining, outstanding.currency, "en-GB")} remaining before any allocation is approved. A suggested partial payment does not confirm that remainder as debt.`
                : "An unpaid remainder stays unclassified until a person reviews it."
            }
          />
          <ResultCard
            title="Unresolved discrepancy"
            body={
              review
                ? review.explanation
                : "A name or reference difference stays in review. It is not treated as confirmed debt without human approval."
            }
          />
          <ResultCard
            title="Duplicate transaction"
            body={run.duplicates[0]?.explanation ?? "A repeated receipt is flagged for review before either line is allocated twice."}
          />
        </div>
      </div>
    </section>
  );
}

function ResultCard({ title, body }: { title: string; body: string }) {
  return (
    <article className="rounded-[14px] border border-line bg-canvas p-5">
      <h3 className="text-base font-semibold">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-secondary">{body}</p>
    </article>
  );
}
