import { minorToDecimal } from "@/lib/domain/money";
import type { WorkspaceState } from "@/lib/domain/types";

const FORMULA_PREFIX = /^[=+\-@\t\r]/;

export function escapeCsvCell(value: string): string {
  const safe = FORMULA_PREFIX.test(value) ? `'${value}` : value;
  return `"${safe.replaceAll('"', '""')}"`;
}

export function toCsv(rows: string[][]): string {
  return rows.map((row) => row.map((cell) => escapeCsvCell(cell)).join(",")).join("\r\n");
}

export function buildWorkspaceCsv(state: WorkspaceState, exportedAt: string): string {
  const headers = [
    "record_type",
    "id",
    "reference",
    "party",
    "date",
    "currency",
    "amount",
    "source",
    "branch",
    "classification",
    "related_record",
    "decision",
    "reason",
    "timestamp",
  ];
  const rows: string[][] = [headers];
  const profile = state.profile;
  rows.push([
    "session",
    "",
    profile?.businessName ?? "",
    profile?.country ?? "",
    "",
    profile?.reportingCurrency ?? "",
    "",
    "session-only browser storage",
    "",
    "",
    "",
    "",
    "Exported from the local workspace. This file was not transmitted.",
    exportedAt,
  ]);

  for (const invoice of state.invoices) {
    const decision = state.invoiceDecisions.find((item) => item.invoiceId === invoice.id);
    rows.push([
      invoice.kind,
      invoice.id,
      invoice.reference,
      invoice.customer,
      invoice.date,
      invoice.currency,
      minorToDecimal(invoice.amountMinor, invoice.currency),
      invoice.sourceLabel,
      invoice.branch,
      decision?.classification ?? "",
      "",
      decision ? "manual classification" : "",
      decision?.reason ?? "",
      invoice.createdAt,
    ]);
  }

  for (const payment of state.payments) {
    const decision = state.paymentDecisions.find((item) => item.paymentId === payment.id);
    rows.push([
      payment.channel,
      payment.id,
      payment.reference,
      payment.payer,
      payment.date,
      payment.currency,
      minorToDecimal(payment.amountMinor, payment.currency),
      payment.sourceLabel,
      payment.branch,
      payment.origin,
      "",
      decision?.classification ?? "",
      decision?.reason ?? "",
      payment.createdAt,
    ]);
  }

  for (const allocation of state.allocations) {
    rows.push([
      "allocation",
      allocation.id,
      "",
      "",
      allocation.decidedAt.slice(0, 10),
      allocation.currency,
      minorToDecimal(allocation.amountMinor, allocation.currency),
      "",
      "",
      "",
      `${allocation.invoiceId} ${allocation.paymentId}`,
      allocation.decision,
      "Manual allocation",
      allocation.decidedAt,
    ]);
  }

  for (const adjustment of state.adjustments) {
    rows.push([
      "adjustment",
      adjustment.id,
      "",
      "",
      adjustment.date,
      adjustment.currency,
      minorToDecimal(adjustment.amountMinor, adjustment.currency),
      "",
      "",
      "approved_adjustment",
      adjustment.invoiceId,
      "manual",
      adjustment.reason,
      adjustment.createdAt,
    ]);
  }

  for (const missing of state.missingSettlements) {
    rows.push([
      "missing_settlement",
      missing.id,
      "",
      "",
      missing.date,
      missing.currency,
      minorToDecimal(missing.amountMinor, missing.currency),
      missing.channel,
      missing.branch,
      "unresolved",
      "",
      "manual",
      missing.reason,
      missing.createdAt,
    ]);
  }

  for (const evidence of state.deliveryEvidence) {
    rows.push([
      "delivery_evidence",
      evidence.id,
      evidence.reference,
      "",
      evidence.date,
      "",
      "",
      evidence.description,
      evidence.branch,
      "",
      evidence.relatedReference,
      "",
      "",
      evidence.createdAt,
    ]);
  }

  for (const file of state.files) {
    rows.push([
      "file_metadata",
      file.id,
      file.name,
      "",
      "",
      "",
      String(file.size),
      file.type || "unknown type",
      "",
      "",
      "",
      "metadata only",
      "File contents were not stored.",
      file.addedAt,
    ]);
  }

  return toCsv(rows);
}

export function downloadText(filename: string, content: string, mime = "text/csv;charset=utf-8"): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
