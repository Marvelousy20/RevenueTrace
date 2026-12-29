"use client";

import { useState } from "react";
import Link from "next/link";
import { formatMoney } from "@/lib/domain/money";
import {
  annualChargeCents,
  annualDiscountPercent,
  annualMonthlyEquivalentCents,
  comparisonRows,
  pricingCurrency,
  pricingFaqs,
  pricingPlans,
} from "@/lib/content/pricing";

export function PricingBoard() {
  const [annual, setAnnual] = useState(false);

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div role="group" aria-label="Billing period" className="inline-flex rounded-xl border border-line bg-surface p-1">
          <button
            type="button"
            aria-pressed={!annual}
            onClick={() => setAnnual(false)}
            className={`min-h-11 rounded-lg px-4 text-sm font-semibold ${annual ? "text-secondary" : "bg-indigo-soft text-ink"}`}
          >
            Monthly
          </button>
          <button
            type="button"
            aria-pressed={annual}
            onClick={() => setAnnual(true)}
            className={`min-h-11 rounded-lg px-4 text-sm font-semibold ${annual ? "bg-indigo-soft text-ink" : "text-secondary"}`}
          >
            Annual
            <span className="ml-2 font-mono text-xs text-teal">Save {annualDiscountPercent}%</span>
          </button>
        </div>
        <p className="text-sm text-secondary">Prices in US dollars. Other currencies are not converted.</p>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        {pricingPlans.map((plan) => {
          const price =
            plan.monthlyCents === null
              ? "Custom"
              : formatMoney(annual ? annualMonthlyEquivalentCents(plan.monthlyCents) : plan.monthlyCents, pricingCurrency, "en");
          const cadence =
            plan.monthlyCents === null ? "Talk with us about scope" : annual ? "per month, billed annually" : "per month";
          const annualNote =
            plan.monthlyCents !== null && annual
              ? `${formatMoney(annualChargeCents(plan.monthlyCents), pricingCurrency, "en")} billed once a year`
              : null;
          const href = plan.id === "enterprise" ? "/contact?topic=enterprise" : "/contact?topic=sales";
          const cta = plan.id === "enterprise" ? "Talk to us" : plan.id === "growth" ? "Request Growth" : "Request Essentials";
          return (
            <article key={plan.id} className={`flex flex-col rounded-[18px] border bg-elevated p-6 ${plan.id === "growth" ? "border-primary" : "border-line"}`}>
              <h2 className="font-display text-2xl font-medium tracking-[-0.03em]">{plan.name}</h2>
              <p className="mt-3 font-mono text-3xl tracking-[-0.03em] text-ink">{price}</p>
              <p className="mt-1 text-sm text-secondary">{cadence}</p>
              {annualNote ? <p className="mt-1 text-xs text-secondary">{annualNote}</p> : null}
              <p className="mt-4 text-sm leading-6 text-secondary">{plan.summary}</p>
              <ul className="mt-4 flex-1 space-y-2 border-t border-line pt-4">
                {plan.points.map((item) => (
                  <li key={item} className="text-sm leading-6 text-ink">
                    {item}
                  </li>
                ))}
              </ul>
              <Link href={href} className="mt-5 inline-flex min-h-12 items-center justify-center rounded-[12px] bg-primary px-4 text-sm font-semibold text-on-primary hover:bg-primary-hover">
                {cta}
              </Link>
            </article>
          );
        })}
      </div>

      <section className="mt-12" aria-labelledby="compare-heading">
        <h2 id="compare-heading" className="font-display text-2xl font-semibold">Compare plans</h2>
        <ul className="mt-4 divide-y divide-line rounded-[14px] border border-line md:hidden">
          {comparisonRows.map((row) => (
            <li key={row.feature} className="px-4 py-3">
              <p className="text-sm font-semibold">{row.feature}</p>
              <p className="mt-1 text-sm text-secondary">Essentials: {row.essentials}</p>
              <p className="text-sm text-secondary">Growth: {row.growth}</p>
              <p className="text-sm text-secondary">Enterprise: {row.enterprise}</p>
            </li>
          ))}
        </ul>
        <div className="mt-4 hidden overflow-x-auto rounded-[14px] border border-line md:block">
          <table className="w-full border-collapse text-sm">
            <caption className="sr-only">Feature comparison across Essentials, Growth and Enterprise</caption>
            <thead>
              <tr className="border-b border-line bg-canvas text-left">
                <th scope="col" className="px-4 py-3 font-semibold">Feature</th>
                <th scope="col" className="px-4 py-3 font-semibold">Essentials</th>
                <th scope="col" className="px-4 py-3 font-semibold">Growth</th>
                <th scope="col" className="px-4 py-3 font-semibold">Enterprise</th>
              </tr>
            </thead>
            <tbody>
              {comparisonRows.map((row) => (
                <tr key={row.feature} className="border-b border-line last:border-0">
                  <th scope="row" className="px-4 py-3 text-left font-medium">{row.feature}</th>
                  <td className="px-4 py-3 text-secondary">{row.essentials}</td>
                  <td className="px-4 py-3 text-secondary">{row.growth}</td>
                  <td className="px-4 py-3 text-secondary">{row.enterprise}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-12 grid gap-4 md:grid-cols-2" aria-labelledby="services-heading">
        <h2 id="services-heading" className="sr-only">Additional services</h2>
        <article className="rounded-[14px] border border-line p-5">
          <h3 className="text-lg font-semibold">Historical reconciliation</h3>
          <p className="mt-2 text-sm leading-6 text-secondary">
            A look-back across older invoices, statements and settlements is scoped separately. The period, the sources and the volume are agreed before that work starts. It is not included in the monthly allowance.
          </p>
          <Link href="/contact?topic=sales" className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold text-primary">
            Ask about a historical review
          </Link>
        </article>
        <article className="rounded-[14px] border border-line p-5">
          <h3 className="text-lg font-semibold">Enterprise enquiries</h3>
          <p className="mt-2 text-sm leading-6 text-secondary">
            Several entities, a custom transaction allowance, agreed integrations and dedicated support are discussed before a proposal. Integrations are connected only with your authorisation.
          </p>
          <Link href="/contact?topic=enterprise" className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold text-primary">
            Talk to us about Enterprise
          </Link>
        </article>
      </section>

      <section className="mt-12" aria-labelledby="pricing-faq-heading">
        <h2 id="pricing-faq-heading" className="font-display text-2xl font-semibold">Pricing questions</h2>
        <div className="mt-4 divide-y divide-line border-y border-line">
          {pricingFaqs.map((item) => (
            <article key={item.id} className="py-4">
              <h3 className="font-semibold">{item.question}</h3>
              <p className="mt-2 text-sm leading-6 text-secondary">{item.answer}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
