import type { AllocationDraft } from "@/lib/domain/types";

/**
 * Future reconciliation API. This frontend does not call a server.
 * Implementations must preserve the allocation rules in lib/domain/allocation.ts
 * and must not treat model output as an approved financial decision.
 */
export interface ReconciliationApi {
  listSuggestions(input: SuggestionRequest): Promise<MatchSuggestion[]>;
  submitAllocation(input: AllocationDraft[]): Promise<{ accepted: boolean }>;
}

export interface SuggestionRequest {
  invoiceIds: string[];
  paymentIds: string[];
  currency: string;
}

export interface MatchSuggestion {
  invoiceIds: string[];
  paymentIds: string[];
  amountMinor: number;
  currency: string;
  rationale: string;
}

export const disconnectedReconciliationApi: ReconciliationApi = {
  async listSuggestions() {
    return [];
  },
  async submitAllocation() {
    return { accepted: false };
  },
};
