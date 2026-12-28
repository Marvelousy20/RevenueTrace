import { PricingBoard } from "@/components/marketing/pricing-board";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "Pricing",
  "Reconvvia plans: Essentials at $49 per month, Growth at $149 per month, and Enterprise custom pricing, with a 20% annual billing discount.",
  "/pricing",
);

const container = "mx-auto w-full max-w-[1240px] px-5 md:px-8 lg:px-12";

export default function PricingPage() {
  return (
    <>
      <header className="border-b border-line">
        <div className={`${container} py-10 md:py-14`}>
          <p className="text-sm font-semibold text-primary">Pricing</p>
          <h1 className="mt-2 max-w-3xl font-display text-4xl font-semibold tracking-[-0.02em] md:text-5xl">
            Clear plans for AI-powered reconciliation volume
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-8 text-secondary">
            Choose a monthly allowance, or save 20% with annual billing. A transaction is one invoice, sales record, bank line, settlement or receipt brought into reconciliation. Matching does not add another transaction.
          </p>
        </div>
      </header>
      <section className={`${container} py-10 md:py-14`}>
        <PricingBoard />
        <p className="mt-8 max-w-3xl text-sm leading-6 text-secondary">
          Join the waitlist for full product access, or send an onboarding enquiry for Essentials, Growth or Enterprise. Commercial terms are confirmed with you before a subscription begins. This website does not take card payments.
        </p>
      </section>
    </>
  );
}
