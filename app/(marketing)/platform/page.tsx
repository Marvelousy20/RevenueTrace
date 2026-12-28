import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { platformCapabilities } from "@/lib/content/site";

export const metadata = pageMetadata(
  "Platform",
  "Explore Reconvvia’s AI-powered payment reconciliation, leakage detection, outstanding revenue management and recovery workflows.",
  "/platform",
);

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
          <p className="text-sm font-semibold text-primary">AI-powered platform</p>
          <h1 className="mt-2 max-w-3xl font-display text-4xl font-semibold tracking-[-0.02em] md:text-5xl">
            Revenue intelligence for what was earned, received and owed
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-8 text-secondary">
            Reconvvia is an AI-powered revenue reconciliation and recovery platform. It helps businesses understand payment relationships, uncover discrepancies and manage outstanding revenue with less manual work.
          </p>
          <Link href="/demo" className="mt-6 inline-flex min-h-11 items-center rounded-xl bg-primary px-4 text-sm font-semibold text-on-primary hover:bg-primary-hover">
            Try live demo
          </Link>
        </div>
      </header>

      <section className={`${container} py-12 md:py-16`} aria-labelledby="features-heading">
        <h2 id="features-heading" className="font-display text-3xl font-semibold tracking-[-0.02em]">
          Six capabilities for revenue operations
        </h2>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {platformCapabilities.map((item, index) => (
            <article key={item.title} className="rounded-[14px] border border-line bg-surface p-5">
              <p className="font-mono text-xs text-primary">0{index + 1}</p>
              <h3 className="mt-2 text-lg font-semibold">{item.title}</h3>
              <p className="mt-2 text-sm leading-6 text-secondary">{item.body}</p>
            </article>
          ))}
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
          <h2 className="mt-2 text-xl font-semibold">AI recommends</h2>
          <p className="mt-2 text-sm leading-6 text-secondary">
            AI is designed to examine references, amounts, dates and customer relationships, then recommend matches, discrepancies and recovery priorities.
          </p>
        </article>
        <article>
          <p className="font-mono text-sm text-secondary">02</p>
          <h2 className="mt-2 text-xl font-semibold">Checks protect the figures</h2>
          <p className="mt-2 text-sm leading-6 text-secondary">
            An allocation cannot exceed either remainder, cross a currency, or reuse a pair. Unallocated receipts, adjustments, disputes and unresolved differences stay out of recoverable debt.
          </p>
        </article>
        <article>
          <p className="font-mono text-sm text-teal">03</p>
          <h2 className="mt-2 text-xl font-semibold">A person approves the action</h2>
          <p className="mt-2 text-sm leading-6 text-secondary">
            Classifying a balance as confirmed outstanding, recording an adjustment, or preparing a reminder is a decision your team makes. AI recommendations remain subject to verification.
          </p>
        </article>
      </section>

      <section className="border-t border-line bg-surface">
        <div className={`${container} py-12 md:py-16`}>
          <h2 className="font-display text-3xl font-semibold tracking-[-0.02em]">Built for cash-flow visibility</h2>
          <p className="mt-3 max-w-3xl text-base leading-7 text-secondary">
            The business value is a lighter administrative load, clearer cash-flow visibility, more accurate financial records and better control of outstanding revenue.
          </p>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div className="rounded-[14px] border border-line bg-canvas p-4">
              <h3 className="font-semibold">What the platform does</h3>
              <p className="mt-2 text-sm leading-6 text-secondary">
                AI-powered reconciliation, discrepancy detection, outstanding revenue management, recovery recommendations and financial reporting. Bank, gateway and accounting connections are agreed with you before they are used.
              </p>
            </div>
            <div className="rounded-[14px] border border-line bg-canvas p-4">
              <h3 className="font-semibold">What it does not do</h3>
              <p className="mt-2 text-sm leading-6 text-secondary">
                Reconvvia is not a general ledger, a bank, a payment processor, a debt collection agency or a financial chatbot. It does not hold customer funds or move them.
              </p>
            </div>
          </div>
          <p className="mt-6 text-sm">
            <Link href="/how-it-works" className="font-semibold text-primary">
              See how Reconvvia works
            </Link>
          </p>
        </div>
      </section>
    </>
  );
}
