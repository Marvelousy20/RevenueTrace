import type { ReactNode } from "react";
import { CurrencyAmount, FigureValue } from "@/components/ui/currency-amount";
import type { CurrencySummary, FigureState } from "@/lib/domain/reconciliation";

export function PositionStatement({
  summary,
  locale,
}: {
  summary: CurrencySummary;
  locale: string;
}) {
  const currency = summary.currency;
  return (
    <section className="rounded-[14px] border border-line bg-surface" aria-labelledby={`position-${currency}`}>
      <div className="flex items-baseline justify-between gap-3 border-b border-line px-4 py-3">
        <h2 id={`position-${currency}`} className="text-base font-semibold">
          {currency}
        </h2>
        <p className="text-xs text-secondary">Not combined with other currencies</p>
      </div>
      <dl className="grid sm:grid-cols-2 xl:grid-cols-4">
        <Metric label="Gross recorded sales" hint={summary.grossMinor === null ? "Add invoices or sales records." : "Sum of commercial records, excluding duplicates."}>
          <FigureValue state={summary.grossMinor === null ? "unknown" : "amount"} minor={summary.grossMinor} currency={currency} locale={locale} />
        </Metric>
        <Metric label="Recognised collections" hint={summary.collectionsMinor === null ? "Add payments before collections can be computed." : "Allocations only. Receipts are not counted twice."}>
          <FigureValue state={summary.collectionsMinor === null ? "unknown" : "amount"} minor={summary.collectionsMinor} currency={currency} locale={locale} />
        </Metric>
        <Metric label="Unallocated receipts" hint={summary.unallocatedMinor === null ? "Unknown until payments are entered." : "Cash received and not applied. This is not an extra debt."}>
          <FigureValue state={summary.unallocatedMinor === null ? "unknown" : "amount"} minor={summary.unallocatedMinor} currency={currency} locale={locale} />
        </Metric>
        <Metric label="Confirmed outstanding" hint={confirmedHint(summary)}>
          <FigureValue state={summary.confirmedState} minor={summary.confirmedOutstandingMinor} currency={currency} locale={locale} />
        </Metric>
        <Metric label="Documented adjustments" hint={summary.adjustmentsState === "none" ? "No adjustment has been recorded." : "Approved discounts, credits or write-offs."}>
          <FigureValue state={summary.adjustmentsState} minor={summary.adjustmentsMinor} currency={currency} locale={locale} />
        </Metric>
        <Metric label="Unresolved differences" hint={summary.unresolvedState === "none" ? "No invoice remainder is classified as unresolved." : "Open balances classified as unexplained."}>
          <FigureValue state={summary.unresolvedState} minor={summary.unresolvedMinor} currency={currency} locale={locale} />
        </Metric>
        <Metric label="Verified new recovery" hint={newRecoveryHint(summary.newRecoveryState)}>
          <FigureValue state={summary.newRecoveryState} minor={summary.newRecoveryMinor} currency={currency} locale={locale} />
        </Metric>
        <Metric label="Net sales" hint="Gross recorded sales minus documented adjustments.">
          <FigureValue state={summary.netSalesMinor === null ? "unknown" : "amount"} minor={summary.netSalesMinor} currency={currency} locale={locale} />
        </Metric>
      </dl>
      <div className="border-t border-line px-4 py-3 text-sm leading-6">
        <p className="font-semibold">Invoice bridge</p>
        <p className="text-secondary">
          Gross recorded sales minus recognised collections, adjustments and every invoice remainder. Unallocated receipts are shown separately so cash already received is not added on top of unpaid invoices.
        </p>
        {summary.bridgeDifferenceMinor === null ? (
          <p className="mt-2">The bridge is unknown until both sales and payments exist.</p>
        ) : summary.bridgeDifferenceMinor === 0 ? (
          <p className="mt-2">
            Bridge difference <CurrencyAmount minor={0} currency={currency} locale={locale} />. The invoice side balances.
          </p>
        ) : (
          <p className="mt-2 text-warning">
            Bridge difference <CurrencyAmount minor={summary.bridgeDifferenceMinor} currency={currency} locale={locale} />. These figures do not balance.
          </p>
        )}
        {summary.integrityWarning ? <p className="mt-2 text-danger">An amount exceeded its source record and was clamped at zero. Review allocations and adjustments.</p> : null}
        <ul className="mt-3 grid gap-1 text-secondary sm:grid-cols-2">
          <li>Disputed balances: <CurrencyAmount minor={summary.disputedMinor} currency={currency} locale={locale} /></li>
          <li>In review: <CurrencyAmount minor={summary.inReviewMinor} currency={currency} locale={locale} /></li>
          <li>Not yet classified: <CurrencyAmount minor={summary.unclassifiedUnpaidMinor} currency={currency} locale={locale} /></li>
          <li>Prior-receipt allocations: <CurrencyAmount minor={summary.priorAllocationMinor} currency={currency} locale={locale} /></li>
        </ul>
        {summary.unallocatedMinor !== null && summary.unclassifiedUnpaidMinor === summary.unallocatedMinor && summary.unallocatedMinor > 0 ? (
          <p className="mt-3">
            Unclassified unpaid invoices and unallocated receipts are the same amount. That cash explains those invoices. It is not a second sum owed, and allocating it is not new recovery.
          </p>
        ) : null}
        {summary.unallocatedMinor !== null && summary.unclassifiedUnpaidMinor !== summary.unallocatedMinor ? (
          <p className="mt-3">
            Unclassified unpaid invoices and unallocated receipts differ. Do not net them automatically.
          </p>
        ) : null}
      </div>
    </section>
  );
}

function Metric({ label, hint, children }: { label: string; hint: string; children: ReactNode }) {
  return (
    <div className="border-b border-line px-4 py-3 sm:border-r">
      <dt className="text-sm text-secondary">{label}</dt>
      <dd className="mt-1">{children}</dd>
      <p className="mt-1 text-xs leading-5 text-secondary">{hint}</p>
    </div>
  );
}

function confirmedHint(summary: CurrencySummary): string {
  if (summary.confirmedState === "unknown" && summary.invoiceCount === 0) return "Unknown until invoices are entered.";
  if (summary.confirmedState === "unknown") return "Unknown while an open invoice is still unclassified or in review.";
  return "Remaining amount on invoices a person classified as confirmed outstanding.";
}

function newRecoveryHint(state: FigureState): string {
  if (state === "unknown") return "Unknown until payments are entered.";
  if (state === "none") return "No payment has been marked as new cash.";
  return "Allocations from payments marked as new cash.";
}
