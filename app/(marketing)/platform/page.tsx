import Link from "next/link";
import { PageHero } from "@/components/marketing/page-hero";
import { pageMetadata } from "@/lib/seo";
import { platformCapabilities } from "@/lib/content/site";
import { container, displayTitle } from "@/lib/layout";

export const metadata = pageMetadata(
  "Platform",
  "Explore Reconvvia’s AI-powered payment reconciliation, leakage detection, outstanding revenue management and recovery workflows.",
  "/platform",
);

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
      <PageHero
        eyebrow="AI-powered platform"
        title="Revenue intelligence for what was earned, received and owed"
        lede="Reconvvia is an AI-powered revenue reconciliation and recovery platform. It helps businesses understand payment relationships, uncover discrepancies and manage outstanding revenue with less manual work."
        actions={
          <Link href="/demo" className="inline-flex min-h-12 items-center rounded-[12px] bg-primary px-5 text-sm font-semibold text-on-primary hover:bg-primary-hover">
            Try live demo
          </Link>
        }
      />

      <section className={`${container} py-16 md:py-24`} aria-labelledby="features-heading">
        <h2 id="features-heading" className={displayTitle}>
          Six capabilities for revenue operations
        </h2>
        <div className="mt-10 divide-y divide-line border-y border-line">
          {platformCapabilities.map((item, index) => (
            <article key={item.title} className="grid gap-2 py-6 md:grid-cols-[72px_240px_1fr] md:gap-8">
              <p className="font-mono text-sm text-primary">0{index + 1}</p>
              <h3 className="text-lg font-semibold text-ink">{item.title}</h3>
              <p className="text-sm leading-6 text-secondary">{item.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="border-y border-line bg-surface">
        <div className={`${container} grid items-start gap-10 py-16 md:grid-cols-12 md:py-24`}>
          <div className="md:col-span-4">
            <h2 className={displayTitle}>Matching is a relationship</h2>
            <p className="mt-4 text-base leading-7 text-secondary">
              The same cash can clear one invoice, several invoices, or part of an instalment plan. Each pattern keeps a remainder instead of forcing a full match.
            </p>
          </div>
          <div className="md:col-span-8">
            <ul className="divide-y divide-line border-y border-line md:hidden">
              {relationships.map((row) => (
                <li key={row[0]} className="py-4">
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
                  <th scope="col" className="py-3 pr-3 font-semibold">Relationship</th>
                  <th scope="col" className="py-3 pr-3 font-semibold">What is compared</th>
                  <th scope="col" className="py-3 font-semibold">Result</th>
                </tr>
              </thead>
              <tbody>
                {relationships.map((row) => (
                  <tr key={row[0]} className="border-b border-line">
                    {row.map((cell) => (
                      <td key={cell} className="py-4 pr-3 align-top leading-6">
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

      <section className={`${container} grid gap-10 py-16 md:grid-cols-3 md:py-24`}>
        <article>
          <p className="font-mono text-sm text-primary">01</p>
          <h2 className="mt-3 text-xl font-semibold">AI recommends</h2>
          <p className="mt-3 text-sm leading-6 text-secondary">
            AI is designed to examine references, amounts, dates and customer relationships, then recommend matches, discrepancies and recovery priorities.
          </p>
        </article>
        <article>
          <p className="font-mono text-sm text-secondary">02</p>
          <h2 className="mt-3 text-xl font-semibold">Checks protect the figures</h2>
          <p className="mt-3 text-sm leading-6 text-secondary">
            An allocation cannot exceed either remainder, cross a currency, or reuse a pair. Unallocated receipts, adjustments, disputes and unresolved differences stay out of recoverable debt.
          </p>
        </article>
        <article>
          <p className="font-mono text-sm text-teal">03</p>
          <h2 className="mt-3 text-xl font-semibold">A person approves the action</h2>
          <p className="mt-3 text-sm leading-6 text-secondary">
            Classifying a balance as confirmed outstanding, recording an adjustment, or preparing a reminder is a decision your team makes. AI recommendations remain subject to verification.
          </p>
        </article>
      </section>

      <section className="border-t border-line bg-surface">
        <div className={`${container} py-16 md:py-24`}>
          <h2 className={displayTitle}>Built for cash-flow visibility</h2>
          <p className="mt-4 max-w-3xl text-base leading-7 text-secondary">
            The business value is a lighter administrative load, clearer cash-flow visibility, more accurate financial records and better control of outstanding revenue.
          </p>
          <div className="mt-8 grid gap-8 md:grid-cols-2">
            <div>
              <h3 className="font-semibold">What the platform does</h3>
              <p className="mt-2 text-sm leading-6 text-secondary">
                AI-powered reconciliation, discrepancy detection, outstanding revenue management, recovery recommendations and financial reporting. Bank, gateway and accounting connections are agreed with you before they are used.
              </p>
            </div>
            <div>
              <h3 className="font-semibold">What it does not do</h3>
              <p className="mt-2 text-sm leading-6 text-secondary">
                Reconvvia is not a general ledger, a bank, a payment processor, a debt collection agency or a financial chatbot. It does not hold customer funds or move them.
              </p>
            </div>
          </div>
          <p className="mt-8 text-sm">
            <Link href="/how-it-works" className="font-semibold text-primary hover:text-primary-hover">
              See how Reconvvia works
            </Link>
          </p>
        </div>
      </section>
    </>
  );
}
