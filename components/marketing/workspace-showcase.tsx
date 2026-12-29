import Link from "next/link";
import { SAMPLE_LABEL, createSampleWorkspace } from "@/lib/demo/sample";
import { runReconciliation } from "@/lib/domain/matching";
import { dashboardMetrics } from "@/lib/domain/metrics";
import { formatMoney } from "@/lib/domain/money";
import { invoiceRemaining } from "@/lib/domain/reconciliation";
import { container, displayTitle } from "@/lib/layout";

const sample = createSampleWorkspace();
const metrics = dashboardMetrics(sample, "USD");
const run = runReconciliation(sample, "2026-11-18T09:00:00.000Z");

export function WorkspaceShowcase() {
  const queue = sample.invoices.slice(0, 5).map((invoice) => {
    const suggestion = run.suggestions.find((item) => item.invoiceIds.includes(invoice.id));
    return {
      invoice,
      remaining: invoiceRemaining(invoice, sample.allocations, sample.adjustments).remaining,
      status: suggestion ? "Suggested match" : "Needs review",
    };
  });

  return (
    <section className="border-y border-line bg-surface py-16 md:py-24" aria-labelledby="workspace-heading">
      <div className={container}>
        <div className="max-w-2xl">
          <h2 id="workspace-heading" className={displayTitle}>
            See your revenue position in one workspace.
          </h2>
          <p className="mt-4 text-lg leading-8 text-secondary">Review what was invoiced, what arrived and what still needs a decision.</p>
        </div>

        <div className="relative mt-10 overflow-hidden rounded-[22px] border border-line bg-elevated">
          <div className="pointer-events-none absolute inset-0 dot-field opacity-50" aria-hidden="true" />
          <div className="relative border-b border-line px-4 py-3 md:px-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-semibold text-ink">Northline Trading · guest workspace</p>
              <p className="text-xs font-semibold text-warning">{SAMPLE_LABEL}</p>
            </div>
          </div>
          <dl className="relative grid gap-px bg-line sm:grid-cols-4">
            <ShowcaseMetric label="Invoiced" value={formatMoney(metrics.totalInvoicedMinor, "USD", "en-GB")} />
            <ShowcaseMetric label="Received" value={formatMoney(metrics.paymentsReceivedMinor, "USD", "en-GB")} />
            <ShowcaseMetric label="Outstanding" value={formatMoney(metrics.outstandingMinor, "USD", "en-GB")} />
            <ShowcaseMetric label="Unallocated" value={formatMoney(metrics.unallocatedMinor, "USD", "en-GB")} />
          </dl>
          <div className="relative overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <caption className="sr-only">Sample reconciliation queue from the Northline Trading ledger</caption>
              <thead className="border-y border-line bg-surface text-secondary">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold md:px-6">Invoice</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Customer</th>
                  <th scope="col" className="px-4 py-3 text-right font-semibold">Remaining</th>
                  <th scope="col" className="px-4 py-3 font-semibold md:px-6">Status</th>
                </tr>
              </thead>
              <tbody>
                {queue.map((row) => (
                  <tr key={row.invoice.id} className="border-b border-line last:border-0">
                    <td className="px-4 py-3 font-medium text-ink md:px-6">{row.invoice.reference}</td>
                    <td className="px-4 py-3 text-secondary">{row.invoice.customer}</td>
                    <td className="px-4 py-3 text-right font-mono tabular text-ink">
                      {formatMoney(row.remaining, row.invoice.currency, "en-GB")}
                    </td>
                    <td className="px-4 py-3 md:px-6">
                      <span className="text-sm font-semibold text-ink">{row.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <ul className="mt-8 grid gap-4 md:grid-cols-3">
          <li className="text-sm leading-6 text-secondary">
            <span className="block font-semibold text-ink">Review suggested matches with supporting evidence.</span>
            References, amounts, dates and payer names stay visible beside each suggestion.
          </li>
          <li className="text-sm leading-6 text-secondary">
            <span className="block font-semibold text-ink">Understand received and outstanding amounts.</span>
            Unallocated receipts stay separate from unpaid invoice remainders.
          </li>
          <li className="text-sm leading-6 text-secondary">
            <span className="block font-semibold text-ink">Export and act on reviewed results.</span>
            The guest workspace can export the current sample position after review.
          </li>
        </ul>

        <Link
          href="/workspace"
          className="mt-8 inline-flex min-h-12 items-center rounded-[12px] bg-primary px-5 text-[15px] font-semibold text-on-primary hover:bg-primary-hover"
        >
          Explore guest workspace
        </Link>
      </div>
    </section>
  );
}

function ShowcaseMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-elevated px-4 py-4 md:px-6">
      <dt className="text-sm text-secondary">{label}</dt>
      <dd className="mt-1 font-mono text-lg tabular text-ink">{value}</dd>
    </div>
  );
}
