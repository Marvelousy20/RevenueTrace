import { DemoApp } from "@/components/demo/demo-app";
import { SAMPLE_LABEL, createSampleWorkspace } from "@/lib/demo/sample";
import { dashboardMetrics } from "@/lib/domain/metrics";
import { formatMoney } from "@/lib/domain/money";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "Live demo",
  "Try Reconvvia with labelled sample invoices, bank transactions and payment settlements. No registration is required.",
  "/demo",
);

const sample = createSampleWorkspace();
const metrics = dashboardMetrics(sample, "USD");

export default function DemoPage() {
  return (
    <div className="mx-auto w-full max-w-[1240px] px-5 py-10 md:px-8 md:py-14 lg:px-12">
      <p className="text-sm font-semibold text-primary">Public demo</p>
      <h1 className="mt-2 max-w-3xl font-display text-4xl font-semibold tracking-[-0.02em] md:text-5xl">
        Reconcile a sample workspace without creating an account
      </h1>
      <p className="mt-4 max-w-3xl text-lg leading-8 text-secondary">
        This demo loads Northline Trading, a fictional business with labelled sample invoices, bank transactions and gateway settlements. The figures below are calculated from those sample records. They are not customer financial data.
      </p>
      <p className="mt-3 text-sm font-semibold text-ink">{SAMPLE_LABEL}</p>
      <dl className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Metric label="Total invoiced revenue" value={formatMoney(metrics.totalInvoicedMinor, "USD", "en-GB")} />
        <Metric label="Total payments received" value={formatMoney(metrics.paymentsReceivedMinor, "USD", "en-GB")} />
        <Metric label="Outstanding revenue" value={formatMoney(metrics.outstandingMinor, "USD", "en-GB")} />
        <Metric label="Unallocated payments" value={formatMoney(metrics.unallocatedMinor, "USD", "en-GB")} />
      </dl>
      <div className="mt-8">
        <DemoApp />
      </div>
      <noscript>
        <p className="mt-6 text-sm leading-6 text-secondary">
          Interactive matching needs JavaScript. The sample totals above are calculated from the labelled records and remain visible without it.
        </p>
      </noscript>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[14px] border border-line bg-surface p-4">
      <dt className="text-sm text-secondary">{label}</dt>
      <dd className="mt-2 font-mono text-lg">{value}</dd>
    </div>
  );
}
