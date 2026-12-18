import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Platform",
  description:
    "How RevenueTrace matches partial and combined payments, separates adjustments from debt, and keeps recovery behind a human decision.",
};

const container = "mx-auto w-full max-w-[1240px] px-5 md:px-8 lg:px-12";

const relationships = [
  ["One payment, one invoice", "Amount, reference and payer", "Full match or a stated remainder"],
  ["One payment, several invoices", "A combined transfer against open items", "Split allocation"],
  ["Several payments, one invoice", "Instalments against the balance", "A running remainder"],
  ["Name or reference differs", "Payer name against the customer record", "Held for a person to review"],
  ["Same reference twice", "Identifier, amount and source", "Duplicate blocked"],
] as const;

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
            RevenueTrace sits between recorded sales and money received. It allocates payments, explains differences and prepares recovery only for a balance someone has confirmed.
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
              ["Name and reference variations", "A different payer name or a delivery reference can be reviewed. It is not approved automatically."],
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
        <div className={`${container} grid items-start gap-8 py-12 md:grid-cols-12 md:py-16`}>
          <div className="md:col-span-4">
            <h2 className="font-display text-3xl font-semibold tracking-[-0.02em]">Matching is a relationship</h2>
            <p className="mt-3 text-base leading-7 text-secondary">
              The same cash can clear one invoice, several invoices, or part of an instalment plan. Each pattern keeps a remainder instead of forcing a full match.
            </p>
          </div>
          <div className="md:col-span-8">
            <ul className="divide-y divide-line border-y border-line md:hidden">
              {relationships.map((row) => (
                <li key={row[0]} className="py-3">
                  <p className="text-sm font-semibold">{row[0]}</p>
                  <p className="mt-1 text-sm leading-6 text-secondary">{row[1]}</p>
                  <p className="mt-1 text-sm leading-6">{row[2]}</p>
                </li>
              ))}
            </ul>
            <table className="hidden w-full border-collapse text-sm md:table">
              <caption className="sr-only">How common payment relationships are treated</caption>
              <thead>
                <tr className="border-b border-line text-left">
                  <th scope="col" className="py-2 pr-3 font-semibold">Relationship</th>
                  <th scope="col" className="py-2 pr-3 font-semibold">What is compared</th>
                  <th scope="col" className="py-2 font-semibold">Result</th>
                </tr>
              </thead>
              <tbody>
                {relationships.map((row) => (
                  <tr key={row[0]} className="border-b border-line">
                    {row.map((cell) => (
                      <td key={cell} className="py-3 pr-3 align-top leading-6">
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className={`${container} grid gap-8 py-12 md:grid-cols-3 md:py-16`}>
        <article>
          <p className="font-mono text-sm text-primary">01</p>
          <h2 className="mt-2 text-xl font-semibold">AI proposes</h2>
          <p className="mt-2 text-sm leading-6 text-secondary">
            RevenueTrace is designed so a suggested match can show why inconsistent references may belong together. In the workspace, your team still confirms every allocation.
          </p>
        </article>
        <article>
          <p className="font-mono text-sm text-secondary">02</p>
          <h2 className="mt-2 text-xl font-semibold">Checks set the bounds</h2>
          <p className="mt-2 text-sm leading-6 text-secondary">
            An allocation cannot exceed either remainder, cross a currency, or reuse a pair. Those checks apply whether or not a suggestion was made.
          </p>
        </article>
        <article>
          <p className="font-mono text-sm text-teal">03</p>
          <h2 className="mt-2 text-xl font-semibold">A person approves the action</h2>
          <p className="mt-2 text-sm leading-6 text-secondary">
            Classifying a balance as confirmed outstanding, recording an adjustment, or preparing a reminder is a decision your team makes. Disputed and unexplained amounts stay out of recovery.
          </p>
        </article>
      </section>

      <section className="border-t border-line bg-surface">
        <div className={`${container} py-12 md:py-16`}>
          <h2 className="font-display text-3xl font-semibold tracking-[-0.02em]">Evidence stays attached</h2>
          <p className="mt-3 max-w-3xl text-base leading-7 text-secondary">
            Every allocation keeps the invoice, the payment, the amount, the currency and the time of the decision. An exception keeps its source, reason, amount and the next action. Removing an allocation restores both remainders because balances are calculated from the records.
          </p>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div className="rounded-[14px] border border-line bg-canvas p-4">
              <h3 className="font-semibold">What the platform does</h3>
              <p className="mt-2 text-sm leading-6 text-secondary">
                Invoice and statement reconciliation, exception review, and drafts for balances your team has confirmed. Connections to banks, gateways and accounting tools are agreed with you before they are used.
              </p>
            </div>
            <div className="rounded-[14px] border border-line bg-canvas p-4">
              <h3 className="font-semibold">What it does not do</h3>
              <p className="mt-2 text-sm leading-6 text-secondary">
                RevenueTrace is not a general ledger, a bank, a payment processor, a debt collection agency or a financial chatbot. It does not hold customer funds or move them.
              </p>
            </div>
          </div>
          <p className="mt-6 text-sm">
            <Link href="/how-it-works" className="font-semibold text-primary">
              See how a reconciliation moves through the workspace
            </Link>
          </p>
        </div>
      </section>
    </>
  );
}
