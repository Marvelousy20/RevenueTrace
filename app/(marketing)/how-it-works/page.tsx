import Link from "next/link";
import { PageHero } from "@/components/marketing/page-hero";
import { WaitlistLink } from "@/components/marketing/waitlist-link";
import { pageMetadata } from "@/lib/seo";
import { workflowStages } from "@/lib/content/site";
import { container, displayTitle } from "@/lib/layout";

export const metadata = pageMetadata(
  "How it works",
  "See how Reconvvia’s AI-powered workflow takes financial records from upload through matching, discrepancy review, recovery and ongoing monitoring.",
  "/how-it-works",
);

export default function HowItWorksPage() {
  return (
    <>
      <PageHero
        eyebrow="How it works"
        title="From financial records to AI-powered revenue clarity"
        lede="Provide the records. AI helps analyse transactions, uncover discrepancies and support recovery. Your team verifies the balances that matter."
      />

      <section className={`${container} py-16 md:py-24`} aria-labelledby="steps-heading">
        <h2 id="steps-heading" className="sr-only">
          Five steps
        </h2>
        <ol className="divide-y divide-line border-y border-line">
          {workflowStages.map((stage, index) => (
            <li key={stage.id} className="grid gap-6 py-8 md:grid-cols-[88px_1fr_240px] md:items-start">
              <p className="font-mono text-sm text-primary">0{index + 1}</p>
              <div>
                <h3 className="font-display text-2xl font-medium tracking-[-0.03em]">{stage.title}</h3>
                <p className="mt-3 text-[15px] leading-7 text-secondary">{stage.body}</p>
              </div>
              <ul className="space-y-2">
                {stage.points.map((point) => (
                  <li key={point} className="flex gap-2 text-sm leading-6 text-ink">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </section>

      <section className="border-t border-line bg-surface py-16 md:py-24">
        <div className={`${container} grid gap-8 lg:grid-cols-2`}>
          <div>
            <h2 className={displayTitle}>Safeguards stay in place</h2>
            <p className="mt-4 text-base leading-7 text-secondary">
              AI recommendations do not turn every gap into debt. Unallocated receipts, documented adjustments, disputed amounts and unresolved discrepancies remain outside recoverable balances until the evidence supports a different classification.
            </p>
          </div>
          <div>
            <p className="text-sm font-semibold">Continue in the guest workspace</p>
            <p className="mt-2 text-sm leading-6 text-secondary">
              The guided demo explains the product. The guest workspace lets you explore the same sample records independently. Join the waitlist when you want full access.
            </p>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <Link href="/demo" className="inline-flex min-h-12 items-center rounded-[12px] bg-primary px-5 text-sm font-semibold text-on-primary hover:bg-primary-hover">
                Try live demo
              </Link>
              <WaitlistLink className="inline-flex min-h-12 items-center rounded-[12px] border border-line px-5 text-sm font-semibold">
                Get started
              </WaitlistLink>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
