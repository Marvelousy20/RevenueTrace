import { parseMoneyToMinor } from "@/lib/domain/money";
import { isIsoDate, newId } from "@/lib/domain/validation";
import type { CashOrigin, InvoiceRecord, PaymentChannel, PaymentRecord } from "@/lib/domain/types";
import { isKnownCurrency } from "@/lib/currencies";

export interface CsvImportResult {
  invoices: InvoiceRecord[];
  payments: PaymentRecord[];
  errors: string[];
}

const REQUIRED = ["record_type", "reference", "party", "date", "currency", "amount"] as const;

export function parseRecordsCsv(text: string, createdAt = new Date().toISOString()): CsvImportResult {
  const errors: string[] = [];
  const invoices: InvoiceRecord[] = [];
  const payments: PaymentRecord[] = [];
  const rows = parseCsv(text);
  if (rows.length < 2) {
    return { invoices, payments, errors: ["The CSV needs a header row and at least one record."] };
  }
  const header = rows[0]?.map((cell) => cell.trim().toLowerCase()) ?? [];
  for (const column of REQUIRED) {
    if (!header.includes(column)) errors.push(`Missing column: ${column}.`);
  }
  if (errors.length) return { invoices, payments, errors };

  const index = Object.fromEntries(header.map((name, position) => [name, position]));
  rows.slice(1).forEach((row, rowIndex) => {
    const line = rowIndex + 2;
    if (row.every((cell) => !cell.trim())) return;
    const recordType = cell(row, index.record_type).toLowerCase();
    const reference = cell(row, index.reference);
    const party = cell(row, index.party);
    const date = cell(row, index.date);
    const currency = cell(row, index.currency).toUpperCase();
    const amount = cell(row, index.amount);
    const source = cell(row, index.source) || "CSV import";
    const branch = cell(row, index.branch);
    const origin = cell(row, index.origin).toLowerCase();

    if (!reference || reference.length > 80) errors.push(`Row ${line}: enter a reference of 1 to 80 characters.`);
    if (!party) errors.push(`Row ${line}: enter a customer or payer.`);
    if (!isIsoDate(date)) errors.push(`Row ${line}: enter a valid date as YYYY-MM-DD.`);
    if (!isKnownCurrency(currency)) errors.push(`Row ${line}: enter a supported currency code.`);
    const parsed = parseMoneyToMinor(amount, currency);
    if (!parsed.ok) errors.push(`Row ${line}: ${parsed.error}`);
    if (errors.some((item) => item.startsWith(`Row ${line}:`))) return;
    if (!parsed.ok) return;

    if (recordType === "invoice" || recordType === "sale") {
      invoices.push({
        id: newId(),
        kind: recordType === "sale" ? "sale" : "invoice",
        reference,
        customer: party,
        amountMinor: parsed.minor,
        currency,
        date,
        sourceLabel: source,
        branch,
        createdAt,
      });
      return;
    }

    const channel = channelFor(recordType);
    if (!channel) {
      errors.push(`Row ${line}: record_type must be invoice, sale, bank, gateway, settlement or receipt.`);
      return;
    }
    const cashOrigin: CashOrigin = origin === "new_cash" ? "new_cash" : "prior_receipt";
    payments.push({
      id: newId(),
      channel,
      reference,
      payer: party,
      amountMinor: parsed.minor,
      currency,
      date,
      sourceLabel: source,
      branch,
      origin: cashOrigin,
      createdAt,
    });
  });

  return { invoices, payments, errors };
}

function channelFor(recordType: string): PaymentChannel | null {
  if (recordType === "bank") return "bank";
  if (recordType === "gateway" || recordType === "settlement") return "gateway";
  if (recordType === "receipt") return "receipt";
  return null;
}

function cell(row: string[], position: number | undefined): string {
  if (position === undefined) return "";
  return (row[position] ?? "").trim();
}

function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let current = "";
  let row: string[] = [];
  let quoted = false;
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    const next = text[index + 1];
    if (quoted) {
      if (char === '"' && next === '"') {
        current += '"';
        index += 1;
      } else if (char === '"') {
        quoted = false;
      } else {
        current += char;
      }
      continue;
    }
    if (char === '"') {
      quoted = true;
      continue;
    }
    if (char === ",") {
      row.push(current);
      current = "";
      continue;
    }
    if (char === "\n") {
      row.push(current);
      rows.push(row);
      row = [];
      current = "";
      continue;
    }
    if (char !== "\r") current += char;
  }
  if (current || row.length) {
    row.push(current);
    rows.push(row);
  }
  return rows;
}
