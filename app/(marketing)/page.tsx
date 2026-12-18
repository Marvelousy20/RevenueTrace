import type { Metadata } from "next";
import Link from "next/link";
import { brand } from "@/lib/brand";
import { EvidenceStrip } from "@/components/marketing/evidence-strip";
import { FaqList } from "@/components/marketing/faq-list";
import { GapCalculator } from "@/components/marketing/gap-calculator";
import { ReconciliationFlow } from "@/components/marketing/reconciliation-flow";
import { WorkflowExplorer } from "@/components/marketing/workflow-explorer";
import { industries, pricingPlans } from "@/lib/content/site";

export const metadata: Metadata = {
  title: "Account for every payment",
  description: brand.supporting,
};

const container = "mx-auto w-full max-w-[1240px] px-5 md:px-8 lg:px-12";

const relationships = [
  ["One payment, one invoice", "Amount, reference and payer", "Full match or a stated remainder"],
  ["One payment, several invoices", "A combined transfer against open items", "Split allocation"],
  ["Several payments, one invoice", "Instalments against the balance", "A running remainder"],
  ["Name or reference differs", "Payer name against the customer record", "Held for a person to review"],
  ["Same reference twice", "Identifier, amount and source", "Duplicate blocked"],
] as const;

export default function HomePage() {
  return (
    <>
      <section className="pt-8 pb-8 md:pt-12 md:pb-10">
        <div className={`${container} grid items-center gap-8 lg:grid-cols-12`}>
          <div className="lg:col-span-5">
            <p className="text-sm font-semibold text-primary">Revenue reconciliation and recovery</p>
            <h1 className="mt-3 font-display text-[2.125rem] font-semibold leading-[1.12] tracking-[-0.02em] text-ink sm:text-5xl lg:text-[3.25rem]">
              {brand.headline}
            </h1>
            <p className="mt-4 max-w-xl text-base leading-7 text-secondary md:text-lg">{brand.supporting}</p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link href="/workspace" className="inline-flex min-h-11 items-center justify-center rounded-xl bg-primary px-4 text-[15px] font-semibold text-white hover:bg-primary-hover">
                {brand.primaryCta}
              </Link>
              <Link href="/how-it-works" className="inline-flex min-h-11 items-center justify-center rounded-xl border border-line bg-surface px-4 text-[15px] font-semibold text-ink hover:bg-muted">
                {brand.secondaryCta}
              </Link>
            </div>
            <p className="mt-4 max-w-md text-sm leading-6 text-secondary">
              The workspace keeps what you enter in this browser. It does not create an account or submit records.
            </p>
          </div>
          <div className="lg:col-span-7">
            <ReconciliationFlow />
          </div>
        </div>
      </section>

      <EvidenceStrip />

      <section className="py-12 md:py-16" aria-labelledby="workflow-heading">
        <div className={container}>
          <div className="mb-6 max-w-2xl">
            <h2 id="workflow-heading" className="font-display text-3xl font-semibold tracking-[-0.02em] md:text-4xl">
              Five stages, one position
            </h2>
            <p className="mt-3 text-base leading-7 text-secondary md:text-lg">
              Records come in, matches are tested, differences are named, and only a verified balance moves toward recovery.
            </p>
          </div>
          <WorkflowExplorer />
        </div>
      </section>

      <section className="border-t border-line py-12 md:py-16" aria-labelledby="matrix-heading">
        <div className={`${container} grid items-start gap-8 lg:grid-cols-12`}>
          <div className="lg:col-span-4">
            <h2 id="matrix-heading" className="font-display text-3xl font-semibold tracking-[-0.02em] md:text-4xl">
              Matching is a relationship, not a guess
            </h2>
            <p className="mt-3 text-base leading-7 text-secondary">
              The same cash can clear one invoice, several invoices, or part of an instalment plan. Each pattern keeps a remainder instead of forcing a full match.
            </p>
          </div>
          <div className="lg:col-span-8">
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

      <section className="border-t border-line bg-surface py-12 md:py-16" aria-labelledby="evidence-review-heading">
        <div className={`${container} grid items-start gap-8 lg:grid-cols-12`}>
          <div className="order-2 lg:order-1 lg:col-span-6">
            <div className="rounded-[14px] border border-line bg-canvas p-4 md:p-5">
              <p className="text-sm font-semibold">Evidence</p>
              <dl className="mt-3 divide-y divide-line text-sm">
                <Row term="Source" value="Bank transaction, kept beside the invoice it may settle" />
                <Row term="Compared with" value="Invoice reference, amount, currency and date" />
                <Row term="Validation" value="Currency matches. Amount is within both remainders. Pair is not already allocated." />
                <Row term="Decision" value="Awaiting a person. Nothing in this panel is approved." />
                <Row term="Model proposal" value="Empty. No reconciliation model is connected in this build." />
              </dl>
            </div>
          </div>
          <div className="order-1 lg:order-2 lg:col-span-6">
            <h2 id="evidence-review-heading" className="font-display text-3xl font-semibold tracking-[-0.02em] md:text-4xl">
              A proposal is not an approval
            </h2>
            <p className="mt-3 text-base leading-7 text-secondary">
              A model may later suggest that two records belong together. Validation checks the amount, the currency and whether the pair was already used. A person decides what can be allocated, adjusted or collected.
            </p>
            <ol className="mt-5 grid gap-3 sm:grid-cols-3">
              <li className="rounded-xl border border-line bg-indigo-soft p-3">
                <p className="text-sm font-semibold text-primary">Propose</p>
                <p className="mt-1 text-sm leading-6 text-ink">A possible link between records, with the reason visible.</p>
              </li>
              <li className="rounded-xl border border-line bg-canvas p-3">
                <p className="text-sm font-semibold">Validate</p>
                <p className="mt-1 text-sm leading-6 text-ink">Deterministic checks on amount, currency and duplicates.</p>
              </li>
              <li className="rounded-xl border border-teal/30 bg-teal-soft p-3">
                <p className="text-sm font-semibold text-teal">Approve</p>
                <p className="mt-1 text-sm leading-6 text-ink">An authorised person accepts the allocation or the balance.</p>
              </li>
            </ol>
          </div>
        </div>
      </section>

      <section className="py-12 md:py-16" aria-labelledby="movement-heading">
        <div className={container}>
          <div className="mb-6 grid gap-4 lg:grid-cols-2">
            <div>
              <h2 id="movement-heading" className="font-display text-3xl font-semibold tracking-[-0.02em] md:text-4xl">
                Applying old cash is not collecting new cash
              </h2>
              <p className="mt-3 text-base leading-7 text-secondary">
                Recognised collections rise when a receipt is allocated. Verified new recovery rises only when that receipt was entered as money collected after the balance was confirmed.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-[14px] border border-line p-4">
                <p className="text-sm font-semibold">Prior receipt</p>
                <p className="mt-2 text-sm leading-6 text-secondary">Already received. Allocating it explains cash you hold. It does not create a recovery result.</p>
              </div>
              <div className="rounded-[14px] border border-teal/30 bg-teal-soft p-4">
                <p className="text-sm font-semibold text-teal">New cash</p>
                <p className="mt-2 text-sm leading-6 text-ink">Collected against a confirmed balance. Collections and verified new recovery both increase.</p>
              </div>
            </div>
          </div>
          <GapCalculator />
        </div>
      </section>

      <section className="border-t border-line py-12 md:py-16" aria-labelledby="industries-heading">
        <div className={container}>
          <div className="mb-2 flex items-end justify-between gap-4">
            <h2 id="industries-heading" className="font-display text-3xl font-semibold tracking-[-0.02em] md:text-4xl">
              Where the records get messy
            </h2>
            <Link href="/industries" className="hidden text-sm font-semibold text-primary sm:inline">
              All industry workflows
            </Link>
          </div>
          <div className="divide-y divide-line border-y border-line">
            {industries.map((industry) => (
              <article key={industry.id} className="grid gap-2 py-4 md:grid-cols-[240px_1fr] md:gap-8">
                <h3 className="text-base font-semibold">{industry.title}</h3>
                <p className="text-sm leading-6 text-secondary">{industry.problem}</p>
              </article>
            ))}
          </div>
          <Link href="/industries" className="mt-4 inline-flex text-sm font-semibold text-primary sm:hidden">
            All industry workflows
          </Link>
        </div>
      </section>

      <section className="border-t border-line bg-surface py-12 md:py-16" aria-labelledby="model-heading">
        <div className={container}>
          <h2 id="model-heading" className="font-display text-3xl font-semibold tracking-[-0.02em] md:text-4xl">
            Priced on volume, scoped before work
          </h2>
          <p className="mt-3 max-w-3xl text-base leading-7 text-secondary">
            The commercial model is a transaction-volume subscription, with historical reconciliation scoped separately and multi-branch monitoring available on a wider plan. A future performance fee, where agreed, applies to verified new cash only.
          </p>
          <div className="mt-6 grid gap-4 lg:grid-cols-3">
            {pricingPlans.map((plan) => (
              <article key={plan.id} className="rounded-[14px] border border-line bg-canvas p-4">
                <h3 className="text-lg font-semibold">{plan.name}</h3>
                <p className="mt-1 font-mono text-xs leading-5 text-primary">{plan.basis}</p>
                <p className="mt-3 text-sm leading-6 text-secondary">{plan.summary}</p>
              </article>
            ))}
          </div>
          <p className="mt-4 text-sm leading-6 text-secondary">
            Rates are not published here. <Link href="/pricing" className="font-semibold text-primary">Read the pricing model</Link>.
          </p>
        </div>
      </section>

      <section className="py-12 md:py-16" aria-labelledby="faq-heading">
        <div className={container}>
          <h2 id="faq-heading" className="mb-4 font-display text-3xl font-semibold tracking-[-0.02em] md:text-4xl">
            Questions finance teams ask first
          </h2>
          <FaqList />
        </div>
      </section>

      <section className="bg-ink-deep text-white">
        <div className={`${container} flex flex-col gap-5 py-10 md:flex-row md:items-end md:justify-between md:py-12`}>
          <div className="max-w-xl">
            <h2 className="font-display text-3xl font-semibold tracking-[-0.02em] md:text-4xl">Bring your own records into the workspace.</h2>
            <p className="mt-3 text-base leading-7 text-white/80">
              Add invoices and payments locally. The position stays unknown until you enter it, and no balance is confirmed for you.
            </p>
          </div>
          <Link href="/workspace" className="inline-flex min-h-11 items-center justify-center rounded-xl bg-primary px-4 text-[15px] font-semibold text-white hover:bg-primary-hover">
            {brand.primaryCta}
          </Link>
        </div>
      </section>
    </>
  );
}

function Row({ term, value }: { term: string; value: string }) {
  return (
    <div className="grid gap-1 py-2.5 sm:grid-cols-[140px_1fr]">
      <dt className="font-medium text-ink">{term}</dt>
      <dd className="text-secondary">{value}</dd>
    </div>
  );
}
