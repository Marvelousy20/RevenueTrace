import { PageHero } from "@/components/marketing/page-hero";
import { PricingBoard } from "@/components/marketing/pricing-board";
import { pageMetadata } from "@/lib/seo";
import { container } from "@/lib/layout";

export const metadata = pageMetadata(
  "Pricing",
  "Reconvvia plans: Essentials at $49 per month, Growth at $149 per month, and Enterprise custom pricing, with a 20% annual billing discount.",
  "/pricing",
);

export default function PricingPage() {
  return (
    <>
      <PageHero
        eyebrow="Pricing"
        title="Clear plans for AI-powered reconciliation volume"
        lede="Choose a monthly allowance, or save 20% with annual billing. A transaction is one invoice, sales record, bank line, settlement or receipt brought into reconciliation. Matching does not add another transaction."
      />
      <section className={`${container} py-16 md:py-20`}>
        <PricingBoard />
        <p className="mt-10 max-w-3xl text-sm leading-6 text-secondary">
          Join the waitlist for full product access, or send an onboarding enquiry for Essentials, Growth or Enterprise. Commercial terms are confirmed with you before a subscription begins. This website does not take card payments.
        </p>
      </section>
    </>
  );
}
