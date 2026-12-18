import type { Metadata } from "next";
import Link from "next/link";
import { brand } from "@/lib/brand";
import { EvidenceStrip } from "@/components/marketing/evidence-strip";
import { FaqList } from "@/components/marketing/faq-list";
import { ReconciliationFlow } from "@/components/marketing/reconciliation-flow";
import { industries } from "@/lib/content/site";
import { formatMoney } from "@/lib/domain/money";
import { pricingCurrency, pricingPlans } from "@/lib/content/pricing";

export const metadata: Metadata = {
  title: "Account for every payment",
  description: brand.supporting,
};

const container = "mx-auto w-full max-w-[1240px] px-5 md:px-8 lg:px-12";

const capabilities = [
  {
    title: "Intelligent payment reconciliation",
    body: "Bring invoices, bank transactions and payment records into one working position, including partial payments and combined transfers.",
    tone: "bg-indigo-soft text-primary",
    icon: "match",
  },
  {
    title: "Revenue discrepancy detection",
    body: "See where recorded sales and recognised collections differ, and keep each difference open until it has an explanation.",
    tone: "bg-warning-soft text-warning",
    icon: "gap",
  },
  {
    title: "Outstanding invoice management",
    body: "Follow unpaid invoices with their remaining balance, currency and the evidence attached to each one.",
    tone: "bg-teal-soft text-teal",
    icon: "invoice",
  },
  {
    title: "Evidence-backed decisions",
    body: "A suggested match is checked against amount, currency and remaining balance. A person confirms what can be allocated or collected.",
    tone: "bg-[#e8efff] text-[#1d4ed8]",
    icon: "evidence",
  },
  {
    title: "Revenue recovery workflows",
    body: "Prepare a statement or reminder only after a balance has been verified as still owed. Disputed amounts stay out of that queue.",
    tone: "bg-indigo-soft text-primary",
    icon: "recover",
  },
  {
    title: "Multi-location and multi-currency",
    body: "Work across branches and keep each currency separate. Amounts are never added across currencies or converted in silence.",
    tone: "bg-teal-soft text-teal",
    icon: "globe",
  },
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
          </div>
          <div className="lg:col-span-7">
            <ReconciliationFlow />
          </div>
        </div>
      </section>

      <EvidenceStrip />

      <section className="py-12 md:py-14" aria-labelledby="capabilities-heading">
        <div className={container}>
          <div className="max-w-2xl">
            <h2 id="capabilities-heading" className="font-display text-3xl font-semibold tracking-[-0.02em] md:text-4xl">
              From payment records to a position you can act on
            </h2>
            <p className="mt-3 text-base leading-7 text-secondary">
              RevenueTrace is for finance teams that need to know what was earned, what arrived, and what is genuinely still owed.
            </p>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {capabilities.map((item) => (
              <article key={item.title} className="rounded-[14px] border border-line bg-surface p-5">
                <span className={`inline-flex h-9 w-9 items-center justify-center rounded-xl ${item.tone}`} aria-hidden="true">
                  <CapabilityMark name={item.icon} />
                </span>
                <h3 className="mt-3 text-base font-semibold">{item.title}</h3>
                <p className="mt-2 text-sm leading-6 text-secondary">{item.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-line bg-surface py-12 md:py-14" aria-labelledby="industries-heading">
        <div className={container}>
          <div className="mb-2 flex items-end justify-between gap-4">
            <h2 id="industries-heading" className="font-display text-3xl font-semibold tracking-[-0.02em] md:text-4xl">
              Built for businesses that collect in more than one way
            </h2>
            <Link href="/industries" className="hidden text-sm font-semibold text-primary sm:inline">
              Industry workflows
            </Link>
          </div>
          <div className="mt-4 divide-y divide-line border-y border-line">
            {industries.map((industry) => (
              <article key={industry.id} className="grid gap-2 py-4 md:grid-cols-[240px_1fr] md:gap-8">
                <h3 className="text-base font-semibold">{industry.title}</h3>
                <p className="text-sm leading-6 text-secondary">{industry.problem}</p>
              </article>
            ))}
          </div>
          <Link href="/industries" className="mt-4 inline-flex text-sm font-semibold text-primary sm:hidden">
            Industry workflows
          </Link>
        </div>
      </section>

      <section className="py-12 md:py-14" aria-labelledby="pricing-heading">
        <div className={container}>
          <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <h2 id="pricing-heading" className="font-display text-3xl font-semibold tracking-[-0.02em] md:text-4xl">
                Plans that follow transaction volume
              </h2>
              <p className="mt-3 text-base leading-7 text-secondary">
                Essentials and Growth are proposed monthly plans. Enterprise is scoped with you. Checkout is not available on this website. Request early access to talk through the plan that fits.
              </p>
            </div>
            <Link href="/pricing" className="text-sm font-semibold text-primary">
              Compare plans
            </Link>
          </div>
          <div className="mt-6 grid gap-4 lg:grid-cols-3">
            {pricingPlans.map((plan) => (
              <article key={plan.id} className={`rounded-[14px] border bg-surface p-5 ${plan.id === "growth" ? "border-primary" : "border-line"}`}>
                <h3 className="text-lg font-semibold">{plan.name}</h3>
                <p className="mt-2 font-mono text-2xl tracking-[-0.03em]">
                  {plan.monthlyCents === null ? "Custom" : formatMoney(plan.monthlyCents, pricingCurrency, "en")}
                </p>
                <p className="mt-1 text-sm text-secondary">{plan.monthlyCents === null ? "Agreed scope" : "per month"}</p>
                <p className="mt-3 text-sm leading-6 text-secondary">{plan.summary}</p>
              </article>
            ))}
          </div>
          <Link href="/contact?topic=sales" className="mt-6 inline-flex min-h-11 items-center justify-center rounded-xl bg-primary px-4 text-sm font-semibold text-white hover:bg-primary-hover">
            Request early access
          </Link>
        </div>
      </section>

      <section className="border-t border-line py-12 md:py-14" aria-labelledby="faq-heading">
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
            <h2 className="font-display text-3xl font-semibold tracking-[-0.02em] md:text-4xl">See the position from your own records.</h2>
            <p className="mt-3 text-base leading-7 text-white/80">
              Open the workspace, add the invoices and payments you are authorised to review, and confirm each balance yourself.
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

function CapabilityMark({ name }: { name: (typeof capabilities)[number]["icon"] }) {
  const common = { viewBox: "0 0 16 16", className: "h-4 w-4", fill: "none", stroke: "currentColor", strokeWidth: 1.6 };
  if (name === "gap") {
    return (
      <svg {...common}>
        <path d="M3 12V7M8 12V4M13 12V9" strokeLinecap="round" />
      </svg>
    );
  }
  if (name === "invoice") {
    return (
      <svg {...common}>
        <path d="M4 2.5h6l2.5 2.5V13.5H4z" />
        <path d="M10 2.5V5h2.5M6 8h4M6 10.5h3" />
      </svg>
    );
  }
  if (name === "evidence") {
    return (
      <svg {...common}>
        <circle cx="7" cy="7" r="3.2" />
        <path d="M9.4 9.4 13 13" strokeLinecap="round" />
      </svg>
    );
  }
  if (name === "recover") {
    return (
      <svg {...common}>
        <path d="M3.5 8.5 6.5 11.5 12.5 4.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (name === "globe") {
    return (
      <svg {...common}>
        <circle cx="8" cy="8" r="5.2" />
        <path d="M3 8h10M8 2.8c1.6 1.8 2.4 3.5 2.4 5.2S9.6 11.4 8 13.2C6.4 11.4 5.6 9.7 5.6 8S6.4 4.6 8 2.8z" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <path d="M3 5.5h6M3 10.5h6M11 4v8" strokeLinecap="round" />
    </svg>
  );
}
