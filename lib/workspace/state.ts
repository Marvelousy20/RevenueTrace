import type { BusinessProfile, WorkspaceState } from "@/lib/domain/types";

export const initialState: WorkspaceState = {
  profile: null,
  invoices: [],
  payments: [],
  allocations: [],
  adjustments: [],
  deliveryEvidence: [],
  files: [],
  invoiceDecisions: [],
  paymentDecisions: [],
  missingSettlements: [],
  drafts: {},
  updatedAt: null,
  sessionStartedAt: null,
};

export function hasFinancialRecords(state: WorkspaceState): boolean {
  return (
    state.invoices.length > 0 ||
    state.payments.length > 0 ||
    state.adjustments.length > 0 ||
    state.deliveryEvidence.length > 0 ||
    state.missingSettlements.length > 0 ||
    state.files.length > 0
  );
}

export function browserLocale(): string {
  if (typeof Intl === "undefined") return "en";
  return Intl.DateTimeFormat().resolvedOptions().locale || "en";
}

export function browserTimeZone(): string {
  if (typeof Intl === "undefined") return "UTC";
  return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
}

export function createProfile(input: Omit<BusinessProfile, "locale" | "timeZone"> & Partial<Pick<BusinessProfile, "locale" | "timeZone">>): BusinessProfile {
  return {
    businessName: input.businessName.trim(),
    country: input.country,
    reportingCurrency: input.reportingCurrency,
    branches: input.branches.map((branch) => branch.trim()).filter(Boolean),
    locale: input.locale || browserLocale(),
    timeZone: input.timeZone || browserTimeZone(),
  };
}
