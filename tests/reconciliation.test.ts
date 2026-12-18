import { describe, expect, it } from "vitest";
import { validateAllocations } from "@/lib/domain/allocation";
import { escapeCsvCell, toCsv } from "@/lib/domain/csv";
import { summarizeCurrency } from "@/lib/domain/reconciliation";
import type { AllocationRecord, InvoiceRecord, PaymentRecord, WorkspaceState } from "@/lib/domain/types";
import { workspaceReducer } from "@/lib/workspace/reducer";
import { initialState } from "@/lib/workspace/state";

const now = "2026-12-17T12:00:00.000Z";

function invoice(partial: Partial<InvoiceRecord> & Pick<InvoiceRecord, "id" | "amountMinor">): InvoiceRecord {
  return {
    kind: "invoice",
    reference: partial.id,
    customer: "Customer",
    currency: "USD",
    date: "2026-01-15",
    sourceLabel: "Sales ledger",
    branch: "",
    createdAt: now,
    ...partial,
  };
}

function payment(partial: Partial<PaymentRecord> & Pick<PaymentRecord, "id" | "amountMinor" | "origin">): PaymentRecord {
  return {
    channel: "bank",
    reference: partial.id,
    payer: "Payer",
    currency: "USD",
    date: "2026-01-20",
    sourceLabel: "Bank statement",
    branch: "",
    createdAt: now,
    ...partial,
  };
}

function allocation(
  partial: Pick<AllocationRecord, "id" | "invoiceId" | "paymentId" | "amountMinor"> &
    Partial<AllocationRecord>,
): AllocationRecord {
  return { currency: "USD", decision: "manual", decidedAt: now, ...partial };
}

function ledger(overrides: Partial<WorkspaceState>): WorkspaceState {
  return { ...initialState, ...overrides };
}

describe("blueprint reconciliation identity", () => {
  const base = ledger({
    invoices: [
      invoice({ id: "matched", amountMinor: 78_000_000 }),
      invoice({ id: "cash", amountMinor: 2_100_000 }),
      invoice({ id: "out", amountMinor: 3_200_000 }),
      invoice({ id: "unres", amountMinor: 700_000 }),
      invoice({ id: "disc", amountMinor: 1_000_000 }),
    ],
    payments: [
      payment({ id: "p78", amountMinor: 78_000_000, origin: "prior_receipt" }),
      payment({ id: "p21", amountMinor: 2_100_000, origin: "prior_receipt" }),
    ],
    allocations: [allocation({ id: "a78", invoiceId: "matched", paymentId: "p78", amountMinor: 78_000_000 })],
    adjustments: [
      {
        id: "adj",
        invoiceId: "disc",
        amountMinor: 1_000_000,
        currency: "USD",
        reason: "Approved discount",
        date: "2026-01-18",
        createdAt: now,
      },
    ],
    invoiceDecisions: [
      { invoiceId: "out", classification: "confirmed_outstanding", reason: "Reviewed open items", decidedAt: now },
      { invoiceId: "unres", classification: "unresolved", reason: "Reference does not agree", decidedAt: now },
    ],
  });

  it("explains the opening gap without treating unallocated cash as new debt", () => {
    const summary = summarizeCurrency(base, "USD");
    expect(summary.grossMinor).toBe(85_000_000);
    expect(summary.collectionsMinor).toBe(78_000_000);
    expect(summary.gapMinor).toBe(7_000_000);
    expect(summary.confirmedOutstandingMinor).toBe(3_200_000);
    expect(summary.unallocatedMinor).toBe(2_100_000);
    expect(summary.adjustmentsMinor).toBe(1_000_000);
    expect(summary.unresolvedMinor).toBe(700_000);
    expect(summary.newRecoveryMinor).toBeNull();
    expect(summary.bridgeDifferenceMinor).toBe(0);
    expect(summary.unclassifiedUnpaidMinor).toBe(2_100_000);
    expect(
      (summary.confirmedOutstandingMinor ?? 0) +
        (summary.unallocatedMinor ?? 0) +
        (summary.adjustmentsMinor ?? 0) +
        (summary.unresolvedMinor ?? 0),
    ).toBe(summary.gapMinor);
  });

  it("allocating prior receipts increases collections and leaves new recovery at zero", () => {
    const allocated = workspaceReducer(base, {
      type: "allocate",
      allocations: [allocation({ id: "a21", invoiceId: "cash", paymentId: "p21", amountMinor: 2_100_000 })],
    });
    const summary = summarizeCurrency(allocated, "USD");
    expect(summary.collectionsMinor).toBe(80_100_000);
    expect(summary.unallocatedMinor).toBe(0);
    expect(summary.confirmedOutstandingMinor).toBe(3_200_000);
    expect(summary.newRecoveryMinor).toBeNull();
    expect(summary.priorAllocationMinor).toBe(80_100_000);
    expect(summary.bridgeDifferenceMinor).toBe(0);
  });

  it("records later new cash as recovery and reduces confirmed outstanding", () => {
    const afterPrior = workspaceReducer(base, {
      type: "allocate",
      allocations: [allocation({ id: "a21", invoiceId: "cash", paymentId: "p21", amountMinor: 2_100_000 })],
    });
    const withCash = workspaceReducer(afterPrior, {
      type: "add-payment",
      payment: payment({ id: "p15", amountMinor: 1_500_000, origin: "new_cash", reference: "NEW-15" }),
    });
    const afterNew = workspaceReducer(withCash, {
      type: "allocate",
      allocations: [allocation({ id: "a15", invoiceId: "out", paymentId: "p15", amountMinor: 1_500_000 })],
    });
    const summary = summarizeCurrency(afterNew, "USD");
    expect(summary.collectionsMinor).toBe(81_600_000);
    expect(summary.confirmedOutstandingMinor).toBe(1_700_000);
    expect(summary.unresolvedMinor).toBe(700_000);
    expect(summary.newRecoveryMinor).toBe(1_500_000);
    expect(summary.netSalesMinor).toBe(84_000_000);
    expect(
      (summary.collectionsMinor ?? 0) +
        (summary.confirmedOutstandingMinor ?? 0) +
        (summary.unresolvedMinor ?? 0) +
        summary.unclassifiedUnpaidMinor +
        summary.disputedMinor +
        summary.inReviewMinor,
    ).toBe(summary.netSalesMinor);
    expect((summary.newRecoveryMinor ?? 0) + summary.priorAllocationMinor).toBe(summary.collectionsMinor);
  });
});

describe("allocation guards", () => {
  const state = ledger({
    invoices: [invoice({ id: "inv", amountMinor: 5_000, currency: "EUR", reference: "INV-1" })],
    payments: [
      payment({ id: "pay", amountMinor: 4_000, origin: "prior_receipt", currency: "USD", reference: "PAY-1" }),
      payment({ id: "pay-eur", amountMinor: 4_000, origin: "prior_receipt", currency: "EUR", reference: "PAY-2" }),
    ],
  });

  it("rejects cross-currency allocation", () => {
    const result = validateAllocations([{ invoiceId: "inv", paymentId: "pay", amountMinor: 100 }], state);
    expect(result.ok).toBe(false);
  });

  it("rejects over-allocation and a repeated pair", () => {
    const over = validateAllocations([{ invoiceId: "inv", paymentId: "pay-eur", amountMinor: 6_000 }], state);
    expect(over.ok).toBe(false);
    const once = workspaceReducer(state, {
      type: "allocate",
      allocations: [allocation({ id: "a1", invoiceId: "inv", paymentId: "pay-eur", amountMinor: 1_000, currency: "EUR" })],
    });
    const again = validateAllocations([{ invoiceId: "inv", paymentId: "pay-eur", amountMinor: 500 }], once);
    expect(again.ok).toBe(false);
    const undone = workspaceReducer(once, { type: "undo-allocation", id: "a1" });
    expect(summarizeCurrency(undone, "EUR").collectionsMinor).toBe(0);
    expect(summarizeCurrency(undone, "EUR").unallocatedMinor).toBe(4_000);
  });
});

describe("csv safety", () => {
  it("prefixes spreadsheet formulas", () => {
    expect(escapeCsvCell("=1+1")).toBe(`"'=1+1"`);
    expect(escapeCsvCell("+441234")).toBe(`"'+441234"`);
    expect(escapeCsvCell("-100")).toBe(`"'-100"`);
    expect(escapeCsvCell("@cmd")).toBe(`"'@cmd"`);
    expect(toCsv([["safe", '=HYPERLINK("http://example")']])).toContain(`"'=HYPERLINK`);
  });
});
