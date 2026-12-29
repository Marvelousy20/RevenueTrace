import Link from "next/link";
import { PageHero } from "@/components/marketing/page-hero";
import { pageMetadata } from "@/lib/seo";
import { principles } from "@/lib/content/site";
import { container, displayTitle } from "@/lib/layout";

export const metadata = pageMetadata(
  "About",
  "Reconvvia is an AI-powered financial technology platform helping businesses worldwide reconcile payments, analyse revenue and recover outstanding balances.",
  "/about",
);

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About Reconvvia"
        title="AI-powered revenue operations for businesses worldwide"
        lede="Reconvvia is an AI-powered financial technology platform. It helps companies understand fragmented payment records, identify discrepancies and recover genuinely outstanding revenue."
      />

      <section className={`${container} grid gap-8 py-16 md:grid-cols-12 md:py-24`}>
        <div className="md:col-span-4">
          <h2 className={displayTitle}>Why Reconvvia exists</h2>
        </div>
        <div className="space-y-4 text-base leading-7 text-secondary md:col-span-8">
          <p>
            Businesses receive payments across bank accounts, payment gateways, branches and sales channels. Records become fragmented, references are inconsistent, transactions go unidentified and revenue leakage is easy to miss.
          </p>
          <p>
            Reconvvia’s AI-powered approach is designed to simplify those challenges. AI helps examine payment relationships, surface discrepancies and support recovery decisions, while finance teams retain approval over every confirmed balance.
          </p>
        </div>
      </section>

      <section className="border-y border-line bg-surface">
        <div className={`${container} py-16 md:py-24`}>
          <h2 className={displayTitle}>Our vision</h2>
          <p className="mt-5 max-w-3xl text-xl leading-8 text-ink">
            To make accurate, transparent and AI-powered revenue operations accessible to businesses worldwide.
          </p>
          <p className="mt-6 max-w-3xl text-base leading-7 text-secondary">
            To help businesses gain complete visibility into their revenue through intelligent payment reconciliation, financial analysis and revenue recovery.
          </p>
        </div>
      </section>

      <section className={`${container} py-16 md:py-24`} aria-labelledby="principles-heading">
        <h2 id="principles-heading" className={displayTitle}>
          Our principles
        </h2>
        <div className="mt-10 divide-y divide-line border-y border-line">
          {principles.map((principle, index) => (
            <article key={principle.title} className="grid gap-2 py-6 md:grid-cols-[72px_1fr]">
              <p className="font-mono text-sm text-primary">0{index + 1}</p>
              <div>
                <h3 className="text-lg font-semibold">{principle.title}</h3>
                <p className="mt-2 text-sm leading-6 text-secondary">{principle.body}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="border-t border-line bg-surface">
        <div className={`${container} flex flex-col gap-6 py-14 md:flex-row md:items-end md:justify-between md:py-16`}>
          <div className="max-w-xl">
            <h2 className={displayTitle}>Start with the records you already have.</h2>
            <p className="mt-4 text-base leading-7 text-secondary">
              Try the guided demo, explore the guest workspace, or join the waitlist for full access.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link href="/demo" className="inline-flex min-h-12 items-center justify-center rounded-[12px] bg-primary px-5 text-sm font-semibold text-on-primary hover:bg-primary-hover">
              Try live demo
            </Link>
            <Link href="/contact?topic=general" className="inline-flex min-h-12 items-center justify-center rounded-[12px] border border-line px-5 text-sm font-semibold text-ink">
              Contact us
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
