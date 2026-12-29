import Link from "next/link";
import { container } from "@/lib/layout";

const items = [
  {
    title: "Confirmed outstanding",
    body: "A remaining balance a person has verified as still owed. Only this amount is eligible for recovery.",
  },
  {
    title: "Received but unallocated",
    body: "Money already in the account or settlement that has not been applied to a sales record.",
  },
  {
    title: "Documented adjustments",
    body: "An approved discount, credit or write-off. It explains part of the gap and is not collected.",
  },
  {
    title: "Unresolved",
    body: "A difference with no agreed explanation. It stays out of confirmed debt until the evidence is clear.",
  },
] as const;

export function EvidenceStrip() {
  return (
    <section aria-labelledby="evidence-heading" className="border-y border-line bg-surface py-12 md:py-16">
      <div className={container}>
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <h2 id="evidence-heading" className="font-display text-[clamp(1.75rem,2.6vw,2.4rem)] font-medium tracking-[-0.03em] text-ink">
            Understand what each difference really means.
          </h2>
          <Link href="/platform" className="text-sm font-semibold text-primary hover:text-primary-hover">
            How Reconvvia treats each state
          </Link>
        </div>
        <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item, index) => (
            <article key={item.title} className={index > 0 ? "lg:border-l lg:border-line lg:pl-6" : ""}>
              <p className="font-mono text-xs text-primary">0{index + 1}</p>
              <h3 className="mt-2 text-base font-semibold text-ink">{item.title}</h3>
              <p className="mt-2 text-sm leading-6 text-secondary">{item.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
