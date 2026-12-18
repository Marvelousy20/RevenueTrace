import { describe, expect, it } from "vitest";
import { annualChargeCents, annualMonthlyEquivalentCents, pricingPlans } from "@/lib/content/pricing";

describe("pricing configuration", () => {
  it("applies the proposed 20% annual discount in integer cents", () => {
    const essentials = pricingPlans.find((plan) => plan.id === "essentials");
    const growth = pricingPlans.find((plan) => plan.id === "growth");
    expect(essentials?.monthlyCents).toBe(4900);
    expect(growth?.monthlyCents).toBe(14900);
    expect(annualChargeCents(4900)).toBe(47040);
    expect(annualMonthlyEquivalentCents(4900)).toBe(3920);
    expect(annualChargeCents(14900)).toBe(143040);
    expect(annualMonthlyEquivalentCents(14900)).toBe(11920);
  });
});
