export const annualDiscountPercent = 20;
export const pricingCurrency = "USD";

export const pricingPlans = [
  {
    id: "essentials",
    name: "Essentials",
    monthlyCents: 4900,
    summary: "For a single business reconciling invoices against incoming payments.",
    points: [
      "2,000 transactions per month",
      "One business entity",
      "Three team members",
      "AI-assisted transaction matching",
      "Discrepancy investigation",
      "Outstanding invoice management",
      "Revenue recovery workflows",
      "Financial reports",
    ],
  },
  {
    id: "growth",
    name: "Growth",
    monthlyCents: 14900,
    summary: "For businesses that reconcile several locations from one operating view.",
    points: [
      "15,000 transactions per month",
      "Up to five business locations",
      "Ten team members",
      "Everything in Essentials",
      "Multi-branch monitoring",
      "Advanced reconciliation reports",
      "Advanced recovery workflows",
    ],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    monthlyCents: null,
    summary: "For organisations that need a custom allowance, several entities and agreed integrations.",
    points: [
      "Custom transaction allowances",
      "Multiple business entities",
      "Custom team allowances",
      "Enterprise integrations",
      "Advanced permissions",
      "Dedicated support",
    ],
  },
] as const;

export const comparisonRows = [
  { feature: "Transactions per month", essentials: "2,000", growth: "15,000", enterprise: "Custom" },
  { feature: "Business entities", essentials: "1", growth: "1", enterprise: "Multiple" },
  { feature: "Locations", essentials: "1", growth: "Up to 5", enterprise: "Custom" },
  { feature: "Team members", essentials: "3", growth: "10", enterprise: "Custom" },
  { feature: "AI-assisted matching", essentials: "Included", growth: "Included", enterprise: "Included" },
  { feature: "Discrepancy investigation", essentials: "Included", growth: "Included", enterprise: "Included" },
  { feature: "Outstanding invoices", essentials: "Included", growth: "Included", enterprise: "Included" },
  { feature: "Revenue recovery workflows", essentials: "Included", growth: "Advanced", enterprise: "Advanced" },
  { feature: "Financial reports", essentials: "Included", growth: "Advanced", enterprise: "Advanced" },
  { feature: "Multi-branch monitoring", essentials: "—", growth: "Included", enterprise: "Included" },
  { feature: "Enterprise integrations", essentials: "—", growth: "—", enterprise: "Agreed scope" },
  { feature: "Advanced permissions", essentials: "—", growth: "—", enterprise: "Included" },
  { feature: "Dedicated support", essentials: "—", growth: "—", enterprise: "Included" },
  { feature: "Historical reconciliation", essentials: "Scoped separately", growth: "Scoped separately", enterprise: "Scoped separately" },
] as const;

export const pricingFaqs = [
  {
    id: "transaction",
    question: "What counts as a transaction?",
    answer:
      "A transaction is one invoice, sales record, bank line, gateway settlement or receipt brought into reconciliation during the month. Matching two of those records does not count as a third transaction. Currencies are counted separately and are not converted into one allowance.",
  },
  {
    id: "annual",
    question: "How does annual billing work?",
    answer:
      "Annual billing is calculated at 20% below twelve monthly payments. The price shown on the annual view is the monthly equivalent. The amount billed once a year is twelve times that equivalent. Billing is not available on this website yet.",
  },
  {
    id: "historical",
    question: "Is historical reconciliation included?",
    answer:
      "No. A look-back across older invoices and statements is scoped on its own: the period, the sources and the volume are agreed before that work starts. Ask about it from the contact page.",
  },
  {
    id: "early",
    question: "Can I subscribe from this page?",
    answer:
      "Not yet. The prices describe the proposed plans. Early access opens the reconciliation workspace. Subscription checkout, usage metering and connected data sources are not available here. Use Request early access and we will follow up once a contact address is in place.",
  },
] as const;

export function annualChargeCents(monthlyCents: number): number {
  return Math.round((monthlyCents * 12 * (100 - annualDiscountPercent)) / 100);
}

export function annualMonthlyEquivalentCents(monthlyCents: number): number {
  return Math.round(annualChargeCents(monthlyCents) / 12);
}
