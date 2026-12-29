import Link from "next/link";
import { PageHero } from "@/components/marketing/page-hero";
import { industries } from "@/lib/content/site";
import { pageMetadata } from "@/lib/seo";
import { container } from "@/lib/layout";

export const metadata = pageMetadata(
  "Industries",
  "AI-powered reconciliation workflows for wholesale, retail, e-commerce, logistics, education and property management across locations and currencies.",
  "/industries",
);

export default function IndustriesPage() {
  return (
    <>
      <PageHero
        eyebrow="Industries"
        title="Built for volume, branches and awkward references"
        lede="These are operating patterns Reconvvia’s AI-powered platform is designed to handle, across countries, branches and currencies. Bank, gateway and accounting connections are agreed with you before they are used."
        actions={
          <Link href="/demo" className="inline-flex min-h-12 items-center rounded-[12px] bg-primary px-5 text-sm font-semibold text-on-primary hover:bg-primary-hover">
            Try live demo
          </Link>
        }
      />
      <div className={container}>
        {industries.map((industry, index) => (
          <article id={industry.id} key={industry.id} className="grid gap-6 border-b border-line py-12 md:grid-cols-12 md:py-16">
            <div className="md:col-span-4">
              <p className="font-mono text-xs text-primary">0{index + 1}</p>
              <h2 className="mt-3 font-display text-3xl font-medium tracking-[-0.03em]">{industry.title}</h2>
            </div>
            <div className="md:col-span-8">
              <p className="text-lg leading-8 text-ink">{industry.problem}</p>
              <ol className="mt-6 space-y-3">
                {industry.steps.map((step, stepIndex) => (
                  <li key={step} className="grid grid-cols-[2rem_1fr] gap-3 text-sm leading-6 text-secondary">
                    <span className="font-mono text-primary">0{stepIndex + 1}</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
