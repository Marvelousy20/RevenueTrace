import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Platform",
  description:
    "How RevenueTrace matches partial and combined payments, separates adjustments from debt, and keeps recovery behind a human decision.",
};

const container = "mx-auto w-full max-w-[1240px] px-5 md:px-8 lg:px-12";

export default function PlatformPage() {
  return (
    <>
      <header className="border-b border-line">
        <div className={`${container} py-10 md:py-14`}>
          <p className="text-sm font-semibold text-primary">Platform</p>
          <h1 className="mt-2 max-w-3xl font-display text-4xl font-semibold tracking-[-0.02em] md:text-5xl">
            Reconciliation that knows what the gap means
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-8 text-secondary">
            RevenueTrace is the operations layer between recorded sales and money received. It allocates payments, explains differences and prepares recovery only for a balance someone has confirmed.
          </p>
        </div>
      </header>

      <section className={`${container} grid gap-8 py-12 md:grid-cols-12 md:py-16`}>
        <div className="md:col-span-4">
          <h2 className="font-display text-3xl font-semibold tracking-[-0.02em]">What gets matched</h2>
        </div>
        <div className="md:col-span-8">
          <ul className="divide-y divide-line border-y border-line">
            {[
              ["Partial payments", "Apply part of a receipt and leave a visible remainder on the invoice."],
              ["One transfer, several invoices", "Split a combined payment across the open items it covers, in one currency."],
              ["Name and reference variations", "A different payer name or a delivery reference can be reviewed. It is not auto-approved."],
              ["Duplicate prevention", "The same invoice and payment pair cannot be allocated twice, and a repeated identifier is rejected."],
              ["Missing settlements", "An expected payout that is not in the records is noted as unresolved cash, not as confirmed debt."],
              ["Approved discounts", "A documented adjustment reduces what can be collected and keeps its reason with the record."],
            ].map(([title, body]) => (
              <li key={title} className="grid gap-1 py-4 md:grid-cols-[220px_1fr] md:gap-6">
                <h3 className="font-semibold">{title}</h3>
                <p className="text-sm leading-6 text-secondary">{body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-t border-line bg-surface">
        <div className={`${container} grid gap-8 py-12 md:grid-cols-3 md:py-16`}>
          <article>
            <p className="font-mono text-sm text-primary">01</p>
            <h2 className="mt-2 text-xl font-semibold">AI proposes</h2>
            <p className="mt-2 text-sm leading-6 text-secondary">
              A later model can suggest that inconsistent references belong together and show the reason. This website does not call a model, score a match, or invent a suggestion.
            </p>
          </article>
          <article>
            <p className="font-mono text-sm text-secondary">02</p>
            <h2 className="mt-2 text-xl font-semibold">Validation decides the bounds</h2>
            <p className="mt-2 text-sm leading-6 text-secondary">
              Amounts use integer minor units. An allocation cannot exceed either remainder, cross a currency, or reuse a pair. Those checks do not depend on a model.
            </p>
          </article>
          <article>
            <p className="font-mono text-sm text-teal">03</p>
            <h2 className="mt-2 text-xl font-semibold">A person approves the action</h2>
            <p className="mt-2 text-sm leading-6 text-secondary">
              Classifying a balance as confirmed outstanding, recording an adjustment, or preparing a reminder is a manual decision. Disputed and unexplained amounts stay out of recovery.
            </p>
          </article>
        </div>
      </section>

      <section className={`${container} py-12 md:py-16`}>
        <h2 className="font-display text-3xl font-semibold tracking-[-0.02em]">Evidence stays attached</h2>
        <p className="mt-3 max-w-3xl text-base leading-7 text-secondary">
          Every allocation stores the invoice, the payment, the amount, the currency and the time of the manual decision. An exception keeps its source, reason, amount and the next action. Removing an allocation restores both remainders because balances are calculated from the records, not overwritten.
        </p>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <div className="rounded-[14px] border border-line p-4">
            <h3 className="font-semibold">Inside the boundary</h3>
            <p className="mt-2 text-sm leading-6 text-secondary">
              Invoice and statement reconciliation, exception review, and drafts for balances your team has confirmed. Read-only connections to banks, gateways and accounting tools are a later, authorised step.
            </p>
          </div>
          <div className="rounded-[14px] border border-line p-4">
            <h3 className="font-semibold">Outside the boundary</h3>
            <p className="mt-2 text-sm leading-6 text-secondary">
              RevenueTrace is not a general ledger, a bank, a payment processor, a debt purchaser or a financial chatbot. It does not need to hold customer funds, and this frontend does not move them.
            </p>
          </div>
        </div>
        <p className="mt-6 text-sm">
          <Link href="/how-it-works" className="font-semibold text-primary">
            See the five-stage workflow
          </Link>
        </p>
      </section>
    </>
  );
}
