import { describe, expect, it } from "vitest";
import { createSampleWorkspace } from "@/lib/demo/sample";
import { parseRecordsCsv } from "@/lib/domain/csv-import";
import { runReconciliation } from "@/lib/domain/matching";
import { dashboardMetrics } from "@/lib/domain/metrics";
import { ruleBasedAssist } from "@/lib/ai/fallback";
import { validateAssistRequest } from "@/lib/ai/schema";

describe("sample reconciliation engine", () => {
  const sample = createSampleWorkspace();
  const run = runReconciliation(sample, "2026-11-18T00:00:00.000Z");

  it("suggests an exact match for the fully paid Alder invoice", () => {
    expect(run.suggestions.some((item) => item.kind === "exact" && item.invoiceIds.includes("inv-2401"))).toBe(true);
  });

  it("detects the duplicate INV-2401 receipt", () => {
    expect(run.duplicates.some((item) => item.paymentId === "pay-906" && item.duplicateOf === "pay-901")).toBe(true);
  });

  it("suggests a combined payment for the two Alder invoices", () => {
    expect(run.suggestions.some((item) => item.kind === "combined" && item.paymentIds.includes("pay-904"))).toBe(true);
  });

  it("keeps Harbour Clearing unmatched", () => {
    expect(run.unmatchedPaymentIds).toContain("pay-903");
  });

  it("calculates dashboard metrics from the sample records", () => {
    const metrics = dashboardMetrics(sample, "USD");
    expect(metrics.totalInvoicedMinor).toBe(1_450_000);
    expect(metrics.paymentsReceivedMinor).toBe(1_985_000);
    expect(metrics.outstandingMinor).toBe(1_450_000);
    expect(metrics.reconciliationRate).toBe(0);
    expect(metrics.discrepancyCount).toBeGreaterThan(0);
  });
});

describe("csv import", () => {
  it("reads invoice and bank rows", () => {
    const result = parseRecordsCsv(
      "record_type,reference,party,date,currency,amount\ninvoice,INV-1,Alder,2026-11-03,USD,100.00\nbank,BNK-1,Alder,2026-11-04,USD,100.00\n",
    );
    expect(result.errors).toEqual([]);
    expect(result.invoices).toHaveLength(1);
    expect(result.payments).toHaveLength(1);
    expect(result.invoices[0]?.amountMinor).toBe(10_000);
  });

  it("rejects a missing header", () => {
    const result = parseRecordsCsv("reference,amount\nINV-1,10");
    expect(result.errors.length).toBeGreaterThan(0);
  });
});

describe("ai fallback", () => {
  it("labels rule-based results and refuses to invent balances", () => {
    const parsed = validateAssistRequest({
      task: "summary",
      currency: "USD",
      invoices: [],
      payments: [],
      metrics: {
        totalInvoicedMinor: 0,
        paymentsReceivedMinor: 0,
        outstandingMinor: 0,
        unallocatedMinor: 0,
        reconciliationRate: 0,
        discrepancyCount: 0,
      },
    });
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    const result = ruleBasedAssist(parsed.value);
    expect(result.source).toBe("rule-based");
    expect(result.limitations.join(" ")).toContain("not a live AI-generated result");
  });
});
