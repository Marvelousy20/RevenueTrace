import Link from "next/link";
import { brand } from "@/lib/brand";
import { pageMetadata } from "@/lib/seo";
import { CapabilityExplorer } from "@/components/marketing/capability-explorer";
import { FaqList } from "@/components/marketing/faq-list";
import { HashScroll } from "@/components/marketing/hash-scroll";
import { HeroIllustration } from "@/components/marketing/hero-illustration";
import { WaitlistForm } from "@/components/marketing/waitlist-form";
import { WaitlistLink } from "@/components/marketing/waitlist-link";
import { WorkflowNarrative } from "@/components/marketing/workflow-narrative";
import { WorkspaceShowcase } from "@/components/marketing/workspace-showcase";
import { industries } from "@/lib/content/site";
import { formatMoney } from "@/lib/domain/money";
import { pricingCurrency, pricingPlans } from "@/lib/content/pricing";
import { container, displayTitle } from "@/lib/layout";

export const metadata = pageMetadata(brand.title, brand.description, "/");

const problems = [
  {
    title: "References that do not match",
    body: "Bank narratives, payer names and invoice numbers often describe the same payment in different ways.",
  },
  {
    title: "Partial and combined transfers",
    body: "One receipt can cover several invoices, and one invoice can be settled across instalments.",
  },
  {
    title: "Cash that has arrived but is unexplained",
    body: "A received amount is not the same as an unpaid invoice. Unallocated receipts need their own place.",
  },
  {
    title: "Follow-up that starts too early",
    body: "A remaining balance is not automatically debt. Recovery should wait until a person has verified what is still owed.",
  },
] as const;

const benefits = [
  {
    title: "One working revenue position",
    body: "See what was invoiced, what arrived and what still needs a decision without assembling the picture by hand.",
  },
  {
    title: "Matches with the evidence beside them",
    body: "Suggested relationships keep references, amounts, dates and payer names visible before anyone approves an allocation.",
  },
  {
    title: "Clearer outstanding balances",
    body: "Unallocated receipts, adjustments and unresolved differences stay distinct from confirmed debt.",
  },
  {
    title: "Recovery that starts from verified figures",
    body: "Follow-up is prepared only for balances a person has confirmed. Your accounting system can remain the book of record.",
  },
] as const;

export default function HomePage() {
  return (
    <>
      <HashScroll />
      <section className="hero-wash pt-10 pb-20 md:pt-16 md:pb-28">
        <div className={`${container} grid items-center gap-12 lg:grid-cols-12 lg:gap-10`}>
          <div className="lg:col-span-6">
            <p className="text-sm font-semibold text-primary">{brand.eyebrow}</p>
            <h1 className="mt-4 max-w-xl font-display text-[clamp(2.75rem,5.2vw,5.25rem)] font-medium leading-[1.05] tracking-[-0.04em] text-ink">
              {brand.headline}
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-secondary md:text-[1.2rem]">{brand.supporting}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <WaitlistLink className="inline-flex min-h-12 items-center justify-center rounded-[12px] bg-primary px-5 text-[15px] font-semibold text-on-primary hover:bg-primary-hover">
                {brand.primaryCta}
              </WaitlistLink>
              <Link
                href="/demo"
                className="inline-flex min-h-12 items-center justify-center rounded-[12px] border border-line bg-elevated px-5 text-[15px] font-semibold text-ink hover:bg-muted"
              >
                {brand.demoCta}
              </Link>
            </div>
          </div>
          <div className="lg:col-span-6">
            <HeroIllustration />
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-surface py-16 md:py-24" aria-labelledby="problems-heading">
        <div className={container}>
          <div className="max-w-2xl">
            <h2 id="problems-heading" className={displayTitle}>
              The records rarely arrive in one clean picture.
            </h2>
            <p className="mt-4 text-lg leading-8 text-secondary">
              Finance teams spend time reconstructing what a payment was for, which remainder is real, and which difference still needs evidence.
            </p>
          </div>
          <div className="mt-10 grid gap-8 md:grid-cols-2">
            {problems.map((item) => (
              <article key={item.title} className="border-t border-line pt-5">
                <h3 className="text-lg font-semibold text-ink">{item.title}</h3>
                <p className="mt-2 text-sm leading-6 text-secondary">{item.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <CapabilityExplorer />
      <WorkflowNarrative />

      <section className="border-y border-line bg-surface py-16 md:py-24" aria-labelledby="benefits-heading">
        <div className={container}>
          <div className="max-w-2xl">
            <h2 id="benefits-heading" className={displayTitle}>
              Give finance a position they can act on.
            </h2>
            <p className="mt-4 text-lg leading-8 text-secondary">
              Reconvvia is built for the daily work of matching payments, reviewing differences and recovering only what is genuinely outstanding.
            </p>
          </div>
          <div className="mt-10 grid gap-8 md:grid-cols-2">
            {benefits.map((item) => (
              <article key={item.title}>
                <h3 className="text-lg font-semibold text-ink">{item.title}</h3>
                <p className="mt-2 text-sm leading-6 text-secondary">{item.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <WorkspaceShowcase />

      <section className="border-y border-line bg-surface py-16 md:py-24" aria-labelledby="industries-heading">
        <div className={container}>
          <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <h2 id="industries-heading" className={displayTitle}>
              Built for businesses with complex collections.
            </h2>
            <Link href="/industries" className="text-sm font-semibold text-primary hover:text-primary-hover">
              Industry workflows
            </Link>
          </div>
          <div className="mt-10 divide-y divide-line border-y border-line">
            {industries.map((industry) => (
              <article key={industry.id} className="grid gap-2 py-5 md:grid-cols-[240px_1fr] md:gap-10">
                <h3 className="text-base font-semibold text-ink">{industry.title}</h3>
                <p className="text-sm leading-6 text-secondary">{industry.problem}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24" aria-labelledby="pricing-heading">
        <div className={container}>
          <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <h2 id="pricing-heading" className={displayTitle}>
                Plans that follow transaction volume
              </h2>
              <p className="mt-4 text-lg leading-8 text-secondary">
                Essentials is $49 per month, Growth is $149 per month, and Enterprise is custom priced. Annual billing saves 20%. Join the waitlist for full access, or send a commercial onboarding enquiry.
              </p>
            </div>
            <Link href="/pricing" className="text-sm font-semibold text-primary hover:text-primary-hover">
              Compare plans
            </Link>
          </div>
          <div className="mt-10 grid gap-4 lg:grid-cols-3">
            {pricingPlans.map((plan) => (
              <article key={plan.id} className={`rounded-[18px] border bg-elevated p-6 ${plan.id === "growth" ? "border-primary" : "border-line"}`}>
                <h3 className="font-display text-2xl font-medium tracking-[-0.03em]">{plan.name}</h3>
                <p className="mt-3 font-mono text-3xl tabular tracking-[-0.03em]">
                  {plan.monthlyCents === null ? "Custom" : formatMoney(plan.monthlyCents, pricingCurrency, "en")}
                </p>
                <p className="mt-1 text-sm text-secondary">{plan.monthlyCents === null ? "Custom pricing" : "per month"}</p>
                <p className="mt-4 text-sm leading-6 text-secondary">{plan.summary}</p>
              </article>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <WaitlistLink className="inline-flex min-h-12 items-center justify-center rounded-[12px] bg-primary px-5 text-sm font-semibold text-on-primary hover:bg-primary-hover">
              {brand.waitlistCta}
            </WaitlistLink>
            <Link href="/contact?topic=sales" className="inline-flex min-h-12 items-center justify-center rounded-[12px] border border-line px-5 text-sm font-semibold">
              Request onboarding
            </Link>
          </div>
        </div>
      </section>

      <section className="border-t border-line bg-surface py-16 md:py-24" aria-labelledby="faq-heading">
        <div className={`${container} grid gap-10 lg:grid-cols-12`}>
          <div className="lg:col-span-4">
            <h2 id="faq-heading" className={displayTitle}>
              Questions finance teams ask first
            </h2>
          </div>
          <div className="lg:col-span-8">
            <FaqList />
          </div>
        </div>
      </section>

      <section id="waitlist" className="py-16 md:py-24" aria-labelledby="waitlist-heading">
        <div className={`${container} grid gap-10 lg:grid-cols-12`}>
          <div className="lg:col-span-5">
            <p className="text-sm font-semibold text-primary">Full product access</p>
            <h2 id="waitlist-heading" className={`mt-3 ${displayTitle}`}>
              Ready to reconcile with confidence?
            </h2>
            <p className="mt-4 text-lg leading-8 text-secondary">
              Explore the sample workspace or request access to reconcile your own records.
            </p>
            <p className="mt-4 text-sm leading-6 text-secondary">
              The guided demo and guest workspace use labelled sample records. Join the waitlist to request access for your own invoices, payments and team. Commercial onboarding stays on the contact form.
            </p>
            <p className="mt-4 text-sm leading-6 text-secondary">
              You can also{" "}
              <Link href="/workspace" className="font-semibold text-primary">
                explore the guest workspace
              </Link>{" "}
              or{" "}
              <Link href="/contact?topic=sales" className="font-semibold text-primary">
                send a sales enquiry
              </Link>
              .
            </p>
          </div>
          <div className="lg:col-span-7">
            <WaitlistForm />
          </div>
        </div>
      </section>
    </>
  );
}
