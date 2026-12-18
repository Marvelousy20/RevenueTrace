export const brand = {
  name: "RevenueTrace",
  nameStatus:
    "RevenueTrace is a provisional product name. It is not presented here as a registered trademark or a legal entity.",
  headline: "Account for every payment. Recover what you're owed.",
  supporting:
    "Bring invoices, sales records and payment data together. Identify what has been paid, what remains outstanding and what needs investigation with AI-powered revenue reconciliation.",
  primaryCta: "Explore the workspace",
  secondaryCta: "See how it works",
  description:
    "RevenueTrace helps finance teams reconcile payments, investigate discrepancies and recover verified outstanding revenue.",
  storageKey: "revenuetrace.workspace.v1",
} as const;

export const marketingNav = [
  { href: "/platform", label: "Platform" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/industries", label: "Industries" },
  { href: "/pricing", label: "Pricing" },
  { href: "/about", label: "About" },
] as const;

export const legalNav = [
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
] as const;

export const workspaceNav = [
  { href: "/workspace", label: "Overview", description: "Position for this session" },
  { href: "/workspace/records", label: "Records", description: "Invoices, payments and files" },
  { href: "/workspace/matching", label: "Matching", description: "Manual allocations" },
  { href: "/workspace/exceptions", label: "Exceptions", description: "Classify differences" },
  { href: "/workspace/recovery", label: "Recovery", description: "Drafts for confirmed balances" },
  { href: "/workspace/reports", label: "Reports", description: "Summary and CSV export" },
  { href: "/workspace/settings", label: "Settings", description: "Profile, locale and reset" },
] as const;
