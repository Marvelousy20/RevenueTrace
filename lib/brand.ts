export const brand = {
  name: "Reconvvia",
  url: "https://www.reconvvia.com",
  eyebrow: "AI-Powered Revenue Intelligence",
  headline: "Account for every payment. Recover what you're owed.",
  supporting:
    "Bring your invoices, bank transactions and payment records together. Identify revenue discrepancies, reconcile payments and uncover outstanding revenue with AI.",
  footer:
    "Reconvvia is an AI-powered revenue reconciliation and recovery platform designed to help businesses match payments, identify discrepancies, uncover revenue leakage and manage outstanding revenue.",
  primaryCta: "Get started",
  waitlistCta: "Join the waitlist",
  demoCta: "Try live demo",
  workspaceCta: "Explore guest workspace",
  secondaryCta: "See how it works",
  title: "Reconvvia — AI-Powered Revenue Reconciliation & Recovery",
  description:
    "Reconvvia is an AI-powered revenue reconciliation and recovery platform designed to help businesses match payments, identify discrepancies, uncover revenue leakage and manage outstanding revenue.",
  storageKey: "reconvvia.workspace.v1",
  legacyStorageKey: "revenuetrace.workspace.v1",
} as const;

/**
 * Public contact and legal details.
 * NEXT_PUBLIC_CONTACT_EMAIL — mailbox that receives enquiries. Defaults to the published address.
 * NEXT_PUBLIC_CONTACT_ENDPOINT — optional HTTPS form endpoint. A message is marked sent only after a successful response.
 * RESEND_API_KEY — server-side email delivery key used by /api/contact.
 * CONTACT_FROM_EMAIL — verified sender used by the delivery service.
 * CONTACT_TO_EMAIL — destination mailbox. Defaults to the published contact address.
 * NEXT_PUBLIC_LEGAL_OPERATOR — legal name of the operating organisation.
 * NEXT_PUBLIC_GOVERNING_LAW — governing law, once chosen.
 * NEXT_PUBLIC_PRIVACY_EMAIL — privacy contact, if different from the main mailbox.
 */
export const legalConfig = {
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || "sayhello@reconvvia.com",
  contactEndpoint: process.env.NEXT_PUBLIC_CONTACT_ENDPOINT?.trim() ?? "",
  operatorName: process.env.NEXT_PUBLIC_LEGAL_OPERATOR?.trim() ?? "",
  governingLaw: process.env.NEXT_PUBLIC_GOVERNING_LAW?.trim() ?? "",
  privacyEmail: process.env.NEXT_PUBLIC_PRIVACY_EMAIL?.trim() || "sayhello@reconvvia.com",
} as const;

export const marketingNav = [
  { href: "/platform", label: "Platform" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/pricing", label: "Pricing" },
  { href: "/demo", label: "Demo" },
  { href: "/workspace", label: "Workspace" },
] as const;

export const marketingMenuNav = [
  ...marketingNav,
  { href: "/industries", label: "Industries" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
] as const;

export const footerNav = {
  product: [
    { href: "/platform", label: "Platform" },
    { href: "/how-it-works", label: "How it works" },
    { href: "/pricing", label: "Pricing" },
    { href: "/demo", label: "Live demo" },
    { href: "/workspace", label: "Guest workspace" },
    { href: "/#waitlist", label: "Waitlist" },
  ],
  solutions: [{ href: "/industries", label: "Industries" }],
  company: [
    { href: "/about", label: "About" },
    { href: "/contact", label: "Contact" },
  ],
  legal: [
    { href: "/privacy", label: "Privacy" },
    { href: "/terms", label: "Terms" },
  ],
} as const;

export const workspaceNav = [
  { href: "/workspace", label: "Overview", description: "Revenue position", icon: "overview" },
  { href: "/workspace/invoices", label: "Invoices", description: "Sales records", icon: "invoices" },
  { href: "/workspace/payments", label: "Payments and transactions", description: "Bank and settlements", icon: "payments" },
  { href: "/workspace/reconciliation", label: "Reconciliation", description: "Match payments", icon: "reconciliation" },
  { href: "/workspace/discrepancies", label: "Discrepancies", description: "Review differences", icon: "discrepancies" },
  { href: "/workspace/insights", label: "AI insights", description: "Recommendations", icon: "insights" },
  { href: "/workspace/reports", label: "Reports", description: "Summary and export", icon: "reports" },
  { href: "/workspace/settings", label: "Settings", description: "Guest session", icon: "settings" },
] as const;
