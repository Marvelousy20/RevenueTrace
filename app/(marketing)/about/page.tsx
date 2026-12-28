import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { principles } from "@/lib/content/site";

export const metadata = pageMetadata(
  "About",
  "Reconvvia is an AI-powered financial technology platform helping businesses worldwide reconcile payments, analyse revenue and recover outstanding balances.",
  "/about",
);

const container = "mx-auto w-full max-w-[1240px] px-5 md:px-8 lg:px-12";

export default function AboutPage() {
  return (
    <>
      <header className="border-b border-line">
        <div className={`${container} grid gap-8 py-10 md:grid-cols-12 md:py-14`}>
          <div className="md:col-span-7">
            <p className="text-sm font-semibold text-primary">About Reconvvia</p>
            <h1 className="mt-2 font-display text-4xl font-semibold tracking-[-0.02em] md:text-5xl">
              AI-powered revenue operations for businesses worldwide
            </h1>
            <p className="mt-4 max-w-2xl text-lg leading-8 text-secondary">
              Reconvvia is an AI-powered financial technology platform. It helps companies understand fragmented payment records, identify discrepancies and recover genuinely outstanding revenue.
            </p>
          </div>
          <aside className="rounded-[16px] bg-gradient-to-br from-[#4338CA] via-[#3b4fd8] to-[#2563EB] p-px md:col-span-5">
            <div className="h-full rounded-[15px] bg-surface p-5">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-primary">Our mission</p>
              <p className="mt-3 text-base leading-7 text-ink">
                To help businesses gain complete visibility into their revenue through intelligent payment reconciliation, financial analysis and revenue recovery.
              </p>
            </div>
          </aside>
        </div>
      </header>

      <section className={`${container} grid gap-8 py-12 md:grid-cols-12 md:py-16`}>
        <div className="md:col-span-4">
          <h2 className="font-display text-3xl font-semibold tracking-[-0.02em]">Why Reconvvia exists</h2>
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
        <div className={`${container} py-12 md:py-16`}>
          <h2 className="font-display text-3xl font-semibold tracking-[-0.02em]">Our vision</h2>
          <p className="mt-4 max-w-3xl text-xl leading-8 text-ink">
            To make accurate, transparent and AI-powered revenue operations accessible to businesses worldwide.
          </p>
        </div>
      </section>

      <section className={`${container} py-12 md:py-16`} aria-labelledby="principles-heading">
        <h2 id="principles-heading" className="font-display text-3xl font-semibold tracking-[-0.02em]">
          Our principles
        </h2>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {principles.map((principle, index) => (
            <article key={principle.title} className={`rounded-[14px] border border-line p-5 ${index === principles.length - 1 ? "md:col-span-2" : ""}`}>
              <p className="font-mono text-xs text-primary">0{index + 1}</p>
              <h3 className="mt-2 text-lg font-semibold">{principle.title}</h3>
              <p className="mt-2 text-sm leading-6 text-secondary">{principle.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-ink-deep text-white">
        <div className={`${container} flex flex-col gap-5 py-10 md:flex-row md:items-end md:justify-between md:py-12`}>
          <div className="max-w-xl">
            <h2 className="font-display text-3xl font-semibold tracking-[-0.02em]">Start with the records you already have.</h2>
            <p className="mt-3 text-base leading-7 text-white/80">
              Try the guided demo, explore the guest workspace, or join the waitlist for full access.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link href="/demo" className="inline-flex min-h-11 items-center justify-center rounded-xl bg-primary px-4 text-sm font-semibold text-on-primary hover:bg-primary-hover">
              Try live demo
            </Link>
            <Link href="/contact?topic=general" className="inline-flex min-h-11 items-center justify-center rounded-xl border border-white/20 px-4 text-sm font-semibold text-white">
              Contact us
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
