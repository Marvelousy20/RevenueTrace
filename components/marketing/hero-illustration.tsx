import { SAMPLE_LABEL, createSampleWorkspace } from "@/lib/demo/sample";
import { dashboardMetrics } from "@/lib/domain/metrics";
import { formatMoney } from "@/lib/domain/money";
import { invoiceRemaining } from "@/lib/domain/reconciliation";
import { runReconciliation } from "@/lib/domain/matching";

const sample = createSampleWorkspace();
const metrics = dashboardMetrics(sample, "USD");
const run = runReconciliation(sample, "2026-11-18T09:00:00.000Z");
const invoice = sample.invoices.find((item) => item.id === "inv-2401") ?? sample.invoices[0];
const payment = sample.payments.find((item) => item.id === "pay-901") ?? sample.payments[0];

function formatIsoDate(iso: string) {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
}

export function HeroIllustration() {
  if (!invoice || !payment) return null;

  const queue = sample.invoices.slice(0, 3).map((item) => {
    const suggestion = run.suggestions.find((entry) => entry.invoiceIds.includes(item.id));
    return {
      invoice: item,
      remaining: invoiceRemaining(item, sample.allocations, sample.adjustments).remaining,
      status: suggestion ? "Suggested" : "Open",
    };
  });

  return (
    <figure className="hero-stage relative mx-auto w-full max-w-[560px] lg:max-w-none" aria-labelledby="hero-illustration-caption">
      <figcaption id="hero-illustration-caption" className="sr-only">
        Sample reconciliation workspace showing invoice {invoice.reference} matched to a bank receipt for{" "}
        {formatMoney(invoice.amountMinor, invoice.currency, "en-GB")}. {SAMPLE_LABEL}.
      </figcaption>

      <div className="hero-board relative">
        <div className="pointer-events-none absolute -inset-6 rounded-[28px] dot-field opacity-50" aria-hidden="true" />

        <div className="relative overflow-hidden rounded-[22px] border border-line bg-elevated shadow-[0_24px_60px_rgb(16_27_43_/_0.10)]">
          <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3 md:px-5">
            <div>
              <p className="text-sm font-semibold text-ink">Northline Trading</p>
              <p className="text-xs text-secondary">Reconciliation workspace</p>
            </div>
            <p className="text-xs font-semibold text-warning">{SAMPLE_LABEL}</p>
          </div>

          <dl className="grid grid-cols-3 gap-px bg-line">
            <Metric label="Invoiced" value={formatMoney(metrics.totalInvoicedMinor, "USD", "en-GB")} />
            <Metric label="Received" value={formatMoney(metrics.paymentsReceivedMinor, "USD", "en-GB")} />
            <Metric label="Open" value={formatMoney(metrics.outstandingMinor, "USD", "en-GB")} />
          </dl>

          <table className="w-full text-left text-sm">
            <caption className="sr-only">Sample invoice queue</caption>
            <thead className="border-y border-line bg-surface text-secondary">
              <tr>
                <th scope="col" className="px-4 py-2.5 font-semibold md:px-5">
                  Invoice
                </th>
                <th scope="col" className="hidden px-3 py-2.5 font-semibold sm:table-cell">
                  Customer
                </th>
                <th scope="col" className="px-3 py-2.5 text-right font-semibold">
                  Remaining
                </th>
                <th scope="col" className="px-4 py-2.5 font-semibold md:px-5">
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              {queue.map((row) => (
                <tr key={row.invoice.id} className="border-b border-line last:border-0">
                  <td className="px-4 py-2.5 font-medium text-ink md:px-5">{row.invoice.reference}</td>
                  <td className="hidden px-3 py-2.5 text-secondary sm:table-cell">{row.invoice.customer}</td>
                  <td className="px-3 py-2.5 text-right font-mono tabular text-ink">
                    {formatMoney(row.remaining, row.invoice.currency, "en-GB")}
                  </td>
                  <td className="px-4 py-2.5 text-sm font-semibold text-ink md:px-5">{row.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="hero-float relative z-10 mt-4 grid gap-3 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
          <RecordChip
            kind="Invoice"
            reference={invoice.reference}
            party={invoice.customer}
            date={formatIsoDate(invoice.date)}
            amount={formatMoney(invoice.amountMinor, invoice.currency, "en-GB")}
          />
          <div className="hidden items-center justify-center sm:flex" aria-hidden="true">
            <span className="h-px w-6 bg-primary" />
            <span className="mx-1 h-2 w-2 rounded-full bg-primary" />
            <span className="h-px w-6 bg-primary" />
          </div>
          <RecordChip
            kind="Bank receipt"
            reference={payment.reference}
            party={payment.payer}
            date={formatIsoDate(payment.date)}
            amount={formatMoney(payment.amountMinor, payment.currency, "en-GB")}
          />
        </div>
      </div>

      <div className="relative z-10 mt-4 rounded-[16px] border border-primary/25 bg-primary-soft px-4 py-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-semibold text-ink">Suggested match</p>
          <p className="text-xs font-semibold text-warning">Review required</p>
        </div>
        <p className="mt-1 text-sm leading-6 text-secondary">
          {invoice.reference} and the matching receipt share a reference, amount and payer. A person still confirms the allocation.
        </p>
      </div>
    </figure>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-elevated px-3 py-3 md:px-4">
      <dt className="text-xs text-secondary">{label}</dt>
      <dd className="mt-1 font-mono text-sm tabular text-ink md:text-[15px]">{value}</dd>
    </div>
  );
}

function RecordChip({
  kind,
  reference,
  party,
  date,
  amount,
}: {
  kind: string;
  reference: string;
  party: string;
  date: string;
  amount: string;
}) {
  return (
    <div className="rounded-[16px] border border-line bg-canvas px-3.5 py-3 shadow-[0_12px_30px_rgb(16_27_43_/_0.08)]">
      <p className="text-xs font-semibold text-secondary">{kind}</p>
      <div className="mt-1 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-display text-base font-semibold tracking-[-0.02em] text-ink">{reference}</p>
          <p className="truncate text-xs text-secondary">
            {party} · {date}
          </p>
        </div>
        <p className="shrink-0 font-mono text-sm tabular text-ink">{amount}</p>
      </div>
    </div>
  );
}
