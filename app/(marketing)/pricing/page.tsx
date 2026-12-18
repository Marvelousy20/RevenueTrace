import type { Metadata } from "next";
import Link from "next/link";
import { pricingPlans } from "@/lib/content/site";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Transaction-volume subscriptions, separately scoped historical reconciliation, multi-branch monitoring and enterprise integrations. No published rates.",
};

const container = "mx-auto w-full max-w-[1240px] px-5 md:px-8 lg:px-12";

export default function PricingPage() {
  return (
    <>
      <header className="border-b border-line">
        <div className={`${container} py-10 md:py-14`}>
          <p className="text-sm font-semibold text-primary">Pricing</p>
          <h1 className="mt-2 max-w-3xl font-display text-4xl font-semibold tracking-[-0.02em] md:text-5xl">
            A subscription on volume, with recovery fees kept narrow
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-8 text-secondary">
            Plans are named so the commercial shape is clear. Rates, allowances and discounts are not set on this website. Paid terms are agreed before any purchase.
          </p>
        </div>
      </header>

      <section className={`${container} py-12 md:py-16`}>
        <div className="grid gap-4 lg:grid-cols-3">
          {pricingPlans.map((plan) => (
            <article key={plan.id} className="flex flex-col rounded-[14px] border border-line bg-surface p-5">
              <h2 className="font-display text-2xl font-semibold">{plan.name}</h2>
              <p className="mt-2 font-mono text-xs leading-5 text-primary">{plan.basis}</p>
              <p className="mt-4 text-sm leading-6 text-secondary">{plan.summary}</p>
              <ul className="mt-4 space-y-2 border-t border-line pt-4">
                {plan.covers.map((item) => (
                  <li key={item} className="text-sm leading-6 text-ink">
                    {item}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section className="border-t border-line bg-surface">
        <div className={`${container} grid gap-8 py-12 md:grid-cols-2 md:py-16`}>
          <article>
            <h2 className="font-display text-2xl font-semibold">Historical reconciliation</h2>
            <p className="mt-3 text-sm leading-6 text-secondary">
              A look-back across older invoices, statements and settlements is scoped on its own. The period, the sources and the volume are defined before that work starts. It is not included by default in a subscription.
            </p>
          </article>
          <article>
            <h2 className="font-display text-2xl font-semibold">Verified new cash</h2>
            <p className="mt-3 text-sm leading-6 text-secondary">
              Where a future agreement includes a performance fee, the fee basis is cash collected after a balance was confirmed. Allocating a receipt that had already been received does not create a fee. No fee is charged by this website.
            </p>
          </article>
        </div>
      </section>

      <section className={`${container} py-12 md:py-14`}>
        <h2 className="text-xl font-semibold">Commercial terms are agreed before use</h2>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-secondary">
          There is no checkout on this site. To prepare notes about volumes, a historical period or an integration, use the enquiry form on the{" "}
          <Link href="/contact?topic=product" className="font-semibold text-primary">
            contact page
          </Link>
          . The form copies text on this device and does not deliver it.
        </p>
      </section>
    </>
  );
}
