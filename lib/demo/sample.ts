import type { WorkspaceState } from "@/lib/domain/types";
import { createProfile } from "@/lib/workspace/state";

const createdAt = "2026-11-01T09:00:00.000Z";

export const DEMO_STORAGE_KEY = "reconvvia.demo.v1";
export const SAMPLE_LABEL = "Sample records — not customer financial data";

export function createSampleWorkspace(): WorkspaceState {
  return {
    profile: createProfile({
      businessName: "Northline Trading (sample)",
      country: "GB",
      reportingCurrency: "USD",
      branches: ["London"],
      locale: "en-GB",
      timeZone: "Europe/London",
    }),
    invoices: [
      invoice("inv-2401", "INV-2401", "Alder & Co", 480_000, "2026-11-03"),
      invoice("inv-2402", "INV-2402", "Bramble Retail", 240_000, "2026-11-05"),
      invoice("inv-2403", "INV-2403", "Cedar Logistics", 185_000, "2026-11-08"),
      invoice("inv-2404", "INV-2404", "Alder & Co", 96_000, "2026-11-10"),
      invoice("inv-2405", "INV-2405", "Alder & Co", 54_000, "2026-11-10"),
      invoice("inv-2406", "INV-2406", "Dunlin Foods", 320_000, "2026-11-12"),
      invoice("inv-2407", "INV-2407", "Eastbrook Ltd", 75_000, "2026-11-14"),
    ],
    payments: [
      payment("pay-901", "INV-2401", "Alder & Co", 480_000, "2026-11-04", "bank"),
      payment("pay-902", "INV-2402", "Bramble Retail", 120_000, "2026-11-07", "bank"),
      payment("pay-903", "BNK-903", "Harbour Clearing", 210_000, "2026-11-09", "bank"),
      payment("pay-904", "ALDER NOV", "Alder & Co", 150_000, "2026-11-11", "bank"),
      payment("pay-905", "BNK-905", "Dunlin Food", 320_000, "2026-11-13", "bank"),
      payment("pay-906", "INV-2401", "Alder & Co", 480_000, "2026-11-04", "bank"),
      payment("pay-110", "INV-2403", "Cedar Logistics", 185_000, "2026-11-15", "gateway"),
      payment("pay-907", "INV-2407", "Eastbrook Ltd", 40_000, "2026-11-16", "bank"),
    ],
    allocations: [],
    adjustments: [],
    deliveryEvidence: [],
    files: [],
    invoiceDecisions: [],
    paymentDecisions: [],
    missingSettlements: [
      {
        id: "miss-1",
        amountMinor: 62_000,
        currency: "USD",
        channel: "Card settlement",
        date: "2026-11-17",
        reason: "Sample gateway payout expected from the card processor has not appeared on the bank statement.",
        branch: "London",
        createdAt,
      },
    ],
    drafts: {},
    updatedAt: createdAt,
    sessionStartedAt: createdAt,
  };
}

function invoice(id: string, reference: string, customer: string, amountMinor: number, date: string) {
  return {
    id,
    kind: "invoice" as const,
    reference,
    customer,
    amountMinor,
    currency: "USD",
    date,
    sourceLabel: "Sample sales ledger",
    branch: "London",
    createdAt,
  };
}

function payment(
  id: string,
  reference: string,
  payer: string,
  amountMinor: number,
  date: string,
  channel: "bank" | "gateway",
) {
  return {
    id,
    channel,
    reference,
    payer,
    amountMinor,
    currency: "USD",
    date,
    sourceLabel: channel === "gateway" ? "Sample gateway settlement" : "Sample bank statement",
    branch: "London",
    origin: "prior_receipt" as const,
    createdAt,
  };
}
