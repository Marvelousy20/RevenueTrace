import type { Metadata } from "next";
import { PricingBoard } from "@/components/marketing/pricing-board";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Proposed RevenueTrace plans for Essentials, Growth and Enterprise, with monthly and annual billing, transaction allowances and a feature comparison.",
};

const container = "mx-auto w-full max-w-[1240px] px-5 md:px-8 lg:px-12";

export default function PricingPage() {
  return (
    <>
      <header className="border-b border-line">
        <div className={`${container} py-10 md:py-14`}>
          <p className="text-sm font-semibold text-primary">Pricing</p>
          <h1 className="mt-2 max-w-3xl font-display text-4xl font-semibold tracking-[-0.02em] md:text-5xl">
            Clear plans for reconciliation volume
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-8 text-secondary">
            Choose a monthly allowance, or save 20% with annual billing. A transaction is one invoice, sales record, bank line, settlement or receipt brought into reconciliation. Matching does not add another transaction.
          </p>
        </div>
      </header>
      <section className={`${container} py-10 md:py-14`}>
        <PricingBoard />
        <p className="mt-8 max-w-3xl text-sm leading-6 text-secondary">
          These prices describe the proposed plans. Paid subscriptions are not offered on this website yet. Request early access or an enterprise conversation, and billing terms will be agreed before any charge.
        </p>
      </section>
    </>
  );
}
