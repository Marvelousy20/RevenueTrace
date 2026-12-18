import type { Metadata } from "next";
import Link from "next/link";
import { principles } from "@/lib/content/site";

export const metadata: Metadata = {
  title: "About",
  description: "RevenueTrace helps finance teams tell recorded sales from actual collections, with recovery limited to a verified balance.",
};

const container = "mx-auto w-full max-w-[42rem] px-5 py-10 md:px-8 md:py-14";

export default function AboutPage() {
  return (
    <article className={container}>
      <p className="text-sm font-semibold text-primary">About</p>
      <h1 className="mt-2 font-display text-4xl font-semibold tracking-[-0.02em] md:text-5xl">Why this exists</h1>
      <p className="mt-6 text-lg leading-8 text-ink">
        RevenueTrace is designed to help finance teams understand the difference between recorded sales and actual collections. We believe that every payment should be traceable, every discrepancy should have an explanation, and recovery should begin with a verified balance. Our approach brings reconciliation and collections into one workflow while allowing businesses to retain their existing accounting systems.
      </p>

      <h2 className="mt-10 font-display text-2xl font-semibold">Mission</h2>
      <p className="mt-3 text-base leading-7 text-secondary">
        Give a finance team one working position: what was earned, what was received, what was applied, what was adjusted, and what is still unexplained. Recovery follows that position. It does not replace it.
      </p>

      <h2 className="mt-10 font-display text-2xl font-semibold">Who it is for</h2>
      <p className="mt-3 text-base leading-7 text-secondary">
        International wholesale distributors, retailers, e-commerce companies, logistics firms, private schools, property managers and other businesses that collect through more than one channel or location. The product starts with invoices and statements the business is authorised to use. It is not limited to one country or one currency.
      </p>

      <h2 className="mt-10 font-display text-2xl font-semibold">Models and checks</h2>
      <p className="mt-3 text-base leading-7 text-secondary">
        Inconsistent references are a normal part of collections. A reconciliation model can propose that a transfer, a short reference and an invoice belong together. Deterministic validation then tests the amount, the currency, the remaining balances and whether the pair was already used. An authorised person approves an allocation, an adjustment or a collection step. A proposal never becomes a ledger entry on its own.
      </p>

      <h2 className="mt-10 font-display text-2xl font-semibold">Principles</h2>
      <div className="mt-4 divide-y divide-line border-y border-line">
        {principles.map((principle) => (
          <section key={principle.title} className="py-4">
            <h3 className="font-semibold">{principle.title}</h3>
            <p className="mt-1 text-sm leading-6 text-secondary">{principle.body}</p>
          </section>
        ))}
      </div>

      <h2 className="mt-10 font-display text-2xl font-semibold">What this site is</h2>
      <p className="mt-3 text-base leading-7 text-secondary">
        A complete frontend for that product. The name RevenueTrace is provisional. No legal entity, office or contact address is published because those details are not yet established. The <Link href="/workspace" className="font-semibold text-primary">workspace</Link> runs in the browser. Read the <Link href="/privacy" className="font-semibold text-primary">privacy notice</Link> for the exact handling of what you type.
      </p>
    </article>
  );
}
