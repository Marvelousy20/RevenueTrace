import Link from "next/link";
import { brand } from "@/lib/brand";
import { pageMetadata } from "@/lib/seo";
import { DemoPreview } from "@/components/marketing/demo-preview";
import { EvidenceStrip } from "@/components/marketing/evidence-strip";
import { FaqList } from "@/components/marketing/faq-list";
import { HashScroll } from "@/components/marketing/hash-scroll";
import { SampleResults } from "@/components/marketing/sample-results";
import { WaitlistForm } from "@/components/marketing/waitlist-form";
import { WaitlistLink } from "@/components/marketing/waitlist-link";
import { industries, platformCapabilities } from "@/lib/content/site";
import { formatMoney } from "@/lib/domain/money";
import { pricingCurrency, pricingPlans } from "@/lib/content/pricing";

export const metadata = pageMetadata(brand.title, brand.description, "/");

const container = "mx-auto w-full max-w-[1240px] px-5 md:px-8 lg:px-12";

const aiRoles = [
  {
    title: "Reduce manual reconciliation",
    body: "AI is designed to compare invoices, bank transactions and payment records so finance teams spend less time assembling the same picture by hand.",
  },
  {
    title: "Identify complex payment relationships",
    body: "Partial payments, combined transfers, instalments and inconsistent references are examined as relationships, not isolated lines.",
  },
  {
    title: "Uncover revenue discrepancies",
    body: "Unallocated payments, missing collections, outstanding invoices and leakage signals are surfaced for review before they are treated as debt.",
  },
  {
    title: "Support informed financial decisions",
    body: "Reporting and recovery recommendations stay subject to financial verification and human approval.",
  },
] as const;

export default function HomePage() {
  return (
    <>
      <HashScroll />
      <section className="pt-8 pb-8 md:pt-12 md:pb-10">
        <div className={`${container} grid items-center gap-8 lg:grid-cols-12`}>
          <div className="lg:col-span-5">
            <p className="text-sm font-semibold text-primary">{brand.eyebrow}</p>
            <h1 className="mt-3 font-display text-[2.125rem] font-semibold leading-[1.12] tracking-[-0.02em] text-ink sm:text-5xl lg:text-[3.25rem]">
              {brand.headline}
            </h1>
            <p className="mt-4 max-w-xl text-base leading-7 text-secondary md:text-lg">{brand.supporting}</p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link href="/demo" className="inline-flex min-h-11 items-center justify-center rounded-xl bg-primary px-4 text-[15px] font-semibold text-on-primary hover:bg-primary-hover">
                {brand.demoCta}
              </Link>
              <WaitlistLink className="inline-flex min-h-11 items-center justify-center rounded-xl border border-line bg-surface px-4 text-[15px] font-semibold text-ink hover:bg-muted">
                {brand.primaryCta}
              </WaitlistLink>
            </div>
          </div>
          <div className="lg:col-span-7">
            <DemoPreview />
          </div>
        </div>
      </section>

      <EvidenceStrip />

      <SampleResults />

      <section className="py-12 md:py-14" aria-labelledby="ai-heading">
        <div className={container}>
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-primary">AI-powered revenue operations</p>
            <h2 id="ai-heading" className="mt-2 font-display text-3xl font-semibold tracking-[-0.02em] md:text-4xl">
              Smarter revenue operations, powered by AI.
            </h2>
            <p className="mt-3 text-base leading-7 text-secondary">
              Businesses provide their financial records. Reconvvia’s AI-powered approach is designed to help them understand what they have earned, what they have received and what they are genuinely owed.
            </p>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {aiRoles.map((item) => (
              <article key={item.title} className="rounded-[14px] border border-line bg-surface p-5">
                <h3 className="text-base font-semibold">{item.title}</h3>
                <p className="mt-2 text-sm leading-6 text-secondary">{item.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-line bg-surface py-12 md:py-14" aria-labelledby="capabilities-heading">
        <div className={container}>
          <div className="max-w-2xl">
            <h2 id="capabilities-heading" className="font-display text-3xl font-semibold tracking-[-0.02em] md:text-4xl">
              From payment records to a position you can act on
            </h2>
            <p className="mt-3 text-base leading-7 text-secondary">
              Reconvvia is an AI-powered platform for finance teams that need to know what was earned, what arrived, and what is genuinely still owed.
            </p>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {platformCapabilities.map((item, index) => (
              <article key={item.title} className="rounded-[14px] border border-line bg-canvas p-5">
                <span className={`inline-flex h-9 w-9 items-center justify-center rounded-xl ${capabilityTone(index)}`} aria-hidden="true">
                  <CapabilityMark index={index} />
                </span>
                <h3 className="mt-3 text-base font-semibold">{item.title}</h3>
                <p className="mt-2 text-sm leading-6 text-secondary">{item.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12 md:py-14" aria-labelledby="industries-heading">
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

      <section className="border-t border-line bg-surface py-12 md:py-14" aria-labelledby="pricing-heading">
        <div className={container}>
          <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <h2 id="pricing-heading" className="font-display text-3xl font-semibold tracking-[-0.02em] md:text-4xl">
                Plans that follow transaction volume
              </h2>
              <p className="mt-3 text-base leading-7 text-secondary">
                Essentials is $49 per month, Growth is $149 per month, and Enterprise is custom priced. Annual billing saves 20%. Join the waitlist for full access, or send a commercial onboarding enquiry.
              </p>
            </div>
            <Link href="/pricing" className="text-sm font-semibold text-primary">
              Compare plans
            </Link>
          </div>
          <div className="mt-6 grid gap-4 lg:grid-cols-3">
            {pricingPlans.map((plan) => (
              <article key={plan.id} className={`rounded-[14px] border bg-canvas p-5 ${plan.id === "growth" ? "border-primary" : "border-line"}`}>
                <h3 className="text-lg font-semibold">{plan.name}</h3>
                <p className="mt-2 font-mono text-2xl tracking-[-0.03em]">
                  {plan.monthlyCents === null ? "Custom" : formatMoney(plan.monthlyCents, pricingCurrency, "en")}
                </p>
                <p className="mt-1 text-sm text-secondary">{plan.monthlyCents === null ? "Custom pricing" : "per month"}</p>
                <p className="mt-3 text-sm leading-6 text-secondary">{plan.summary}</p>
              </article>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <WaitlistLink className="inline-flex min-h-11 items-center justify-center rounded-xl bg-primary px-4 text-sm font-semibold text-on-primary hover:bg-primary-hover">
              {brand.waitlistCta}
            </WaitlistLink>
            <Link href="/contact?topic=sales" className="inline-flex min-h-11 items-center justify-center rounded-xl border border-line px-4 text-sm font-semibold">
              Request onboarding
            </Link>
          </div>
        </div>
      </section>

      <section className="py-12 md:py-14" aria-labelledby="faq-heading">
        <div className={container}>
          <h2 id="faq-heading" className="mb-4 font-display text-3xl font-semibold tracking-[-0.02em] md:text-4xl">
            Questions finance teams ask first
          </h2>
          <FaqList />
        </div>
      </section>

      <section id="waitlist" className="border-t border-line bg-surface py-12 md:py-14" aria-labelledby="waitlist-heading">
        <div className={`${container} grid gap-8 lg:grid-cols-12`}>
          <div className="lg:col-span-5">
            <p className="text-sm font-semibold text-primary">Full product access</p>
            <h2 id="waitlist-heading" className="mt-2 font-display text-3xl font-semibold tracking-[-0.02em] md:text-4xl">
              Join the waitlist
            </h2>
            <p className="mt-3 text-base leading-7 text-secondary">
              The guided demo and guest workspace use labelled sample records. Join the waitlist to request access for your own invoices, payments and team. Commercial onboarding stays on the contact form.
            </p>
            <p className="mt-3 text-sm leading-6 text-secondary">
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

      <section className="bg-ink-deep text-white">
        <div className={`${container} flex flex-col gap-5 py-10 md:flex-row md:items-end md:justify-between md:py-12`}>
          <div className="max-w-xl">
            <h2 className="font-display text-3xl font-semibold tracking-[-0.02em] md:text-4xl">See the position from labelled sample records.</h2>
            <p className="mt-3 text-base leading-7 text-white/80">
              Walk through the guided demo, explore the guest workspace, then join the waitlist when you want to reconcile your own records.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link href="/demo" className="inline-flex min-h-11 items-center justify-center rounded-xl bg-primary px-4 text-[15px] font-semibold text-on-primary hover:bg-primary-hover">
              {brand.demoCta}
            </Link>
            <WaitlistLink className="inline-flex min-h-11 items-center justify-center rounded-xl border border-white/20 px-4 text-[15px] font-semibold text-white">
              {brand.primaryCta}
            </WaitlistLink>
          </div>
        </div>
      </section>
    </>
  );
}

function capabilityTone(index: number) {
  const tones = [
    "bg-indigo-soft text-primary",
    "bg-info-soft text-info",
    "bg-warning-soft text-warning",
    "bg-teal-soft text-teal",
    "bg-indigo-soft text-primary",
    "bg-teal-soft text-teal",
  ];
  return tones[index] ?? tones[0];
}

function CapabilityMark({ index }: { index: number }) {
  const common = { viewBox: "0 0 16 16", className: "h-4 w-4", fill: "none", stroke: "currentColor", strokeWidth: 1.6 };
  if (index === 1) {
    return (
      <svg {...common}>
        <path d="M3 5.5h6M3 10.5h6M11 4v8" strokeLinecap="round" />
      </svg>
    );
  }
  if (index === 2) {
    return (
      <svg {...common}>
        <path d="M3 12V7M8 12V4M13 12V9" strokeLinecap="round" />
      </svg>
    );
  }
  if (index === 3) {
    return (
      <svg {...common}>
        <path d="M4 2.5h6l2.5 2.5V13.5H4z" />
        <path d="M10 2.5V5h2.5M6 8h4M6 10.5h3" />
      </svg>
    );
  }
  if (index === 4) {
    return (
      <svg {...common}>
        <path d="M3.5 8.5 6.5 11.5 12.5 4.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (index === 5) {
    return (
      <svg {...common}>
        <path d="M3 12V8M6.5 12V5M10 12V7M13.5 12V4" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <circle cx="7" cy="7" r="3.2" />
      <path d="M9.4 9.4 13 13" strokeLinecap="round" />
    </svg>
  );
}
