import { brand } from "@/lib/brand";
import type {
  AdjustmentRecord,
  AllocationRecord,
  BusinessProfile,
  DeliveryRecord,
  FileMeta,
  InvoiceDecision,
  InvoiceRecord,
  MissingSettlement,
  PaymentDecision,
  PaymentRecord,
  WorkspaceState,
} from "@/lib/domain/types";
import { initialState } from "@/lib/workspace/state";

export function loadState(): WorkspaceState {
  if (typeof window === "undefined") return initialState;
  try {
    const raw =
      localStorage.getItem(brand.storageKey) ??
      sessionStorage.getItem(brand.storageKey) ??
      localStorage.getItem(brand.legacyStorageKey) ??
      sessionStorage.getItem(brand.legacyStorageKey);
    if (!raw) return initialState;
    return loadStateFromRaw(raw);
  } catch {
    return initialState;
  }
}

export function loadStateFromRaw(raw: string): WorkspaceState {
  const parsed: unknown = JSON.parse(raw);
  if (!parsed || typeof parsed !== "object") return initialState;
  const envelope = parsed as { version?: unknown; state?: unknown };
  if (envelope.version !== 1 || !envelope.state || typeof envelope.state !== "object") return initialState;
  return sanitize(envelope.state as Partial<WorkspaceState>);
}

function sanitize(input: Partial<WorkspaceState>): WorkspaceState {
  return {
    profile: isProfile(input.profile) ? input.profile : null,
    invoices: keep(input.invoices, isInvoice),
    payments: keep(input.payments, isPayment),
    allocations: keep(input.allocations, isAllocation),
    adjustments: keep(input.adjustments, isAdjustment),
    deliveryEvidence: keep(input.deliveryEvidence, isDelivery),
    files: keep(input.files, isFile),
    invoiceDecisions: keep(input.invoiceDecisions, isInvoiceDecision),
    paymentDecisions: keep(input.paymentDecisions, isPaymentDecision),
    missingSettlements: keep(input.missingSettlements, isMissing),
    drafts: isStringRecord(input.drafts) ? input.drafts : {},
    updatedAt: typeof input.updatedAt === "string" ? input.updatedAt : null,
    sessionStartedAt: typeof input.sessionStartedAt === "string" ? input.sessionStartedAt : null,
  };
}

function keep<T>(value: unknown, guard: (item: unknown) => item is T): T[] {
  return Array.isArray(value) ? value.filter(guard) : [];
}

function isProfile(value: unknown): value is BusinessProfile {
  if (!isRecord(value)) return false;
  return (
    typeof value.businessName === "string" &&
    typeof value.country === "string" &&
    typeof value.reportingCurrency === "string" &&
    Array.isArray(value.branches) &&
    value.branches.every((branch) => typeof branch === "string") &&
    typeof value.locale === "string" &&
    typeof value.timeZone === "string"
  );
}

function isInvoice(value: unknown): value is InvoiceRecord {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    (value.kind === "invoice" || value.kind === "sale") &&
    typeof value.reference === "string" &&
    typeof value.customer === "string" &&
    Number.isSafeInteger(value.amountMinor) &&
    typeof value.currency === "string" &&
    typeof value.date === "string" &&
    typeof value.sourceLabel === "string" &&
    typeof value.branch === "string" &&
    typeof value.createdAt === "string"
  );
}

function isPayment(value: unknown): value is PaymentRecord {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    (value.channel === "bank" || value.channel === "gateway" || value.channel === "receipt") &&
    typeof value.reference === "string" &&
    typeof value.payer === "string" &&
    Number.isSafeInteger(value.amountMinor) &&
    typeof value.currency === "string" &&
    typeof value.date === "string" &&
    typeof value.sourceLabel === "string" &&
    typeof value.branch === "string" &&
    (value.origin === "prior_receipt" || value.origin === "new_cash") &&
    typeof value.createdAt === "string"
  );
}

function isAllocation(value: unknown): value is AllocationRecord {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.invoiceId === "string" &&
    typeof value.paymentId === "string" &&
    Number.isSafeInteger(value.amountMinor) &&
    typeof value.currency === "string" &&
    value.decision === "manual" &&
    typeof value.decidedAt === "string"
  );
}

function isAdjustment(value: unknown): value is AdjustmentRecord {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.invoiceId === "string" &&
    Number.isSafeInteger(value.amountMinor) &&
    typeof value.currency === "string" &&
    typeof value.reason === "string" &&
    typeof value.date === "string" &&
    typeof value.createdAt === "string"
  );
}

function isDelivery(value: unknown): value is DeliveryRecord {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.reference === "string" &&
    typeof value.relatedReference === "string" &&
    typeof value.date === "string" &&
    typeof value.description === "string" &&
    typeof value.branch === "string" &&
    typeof value.createdAt === "string"
  );
}

function isFile(value: unknown): value is FileMeta {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.name === "string" &&
    Number.isFinite(value.size) &&
    typeof value.type === "string" &&
    Number.isFinite(value.lastModified) &&
    typeof value.addedAt === "string"
  );
}

function isInvoiceDecision(value: unknown): value is InvoiceDecision {
  return (
    isRecord(value) &&
    typeof value.invoiceId === "string" &&
    (value.classification === "confirmed_outstanding" ||
      value.classification === "unresolved" ||
      value.classification === "disputed" ||
      value.classification === "review" ||
      value.classification === "duplicate") &&
    typeof value.reason === "string" &&
    typeof value.decidedAt === "string"
  );
}

function isPaymentDecision(value: unknown): value is PaymentDecision {
  return (
    isRecord(value) &&
    typeof value.paymentId === "string" &&
    (value.classification === "duplicate" || value.classification === "disputed" || value.classification === "review") &&
    typeof value.reason === "string" &&
    typeof value.decidedAt === "string"
  );
}

function isMissing(value: unknown): value is MissingSettlement {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    Number.isSafeInteger(value.amountMinor) &&
    typeof value.currency === "string" &&
    typeof value.channel === "string" &&
    typeof value.date === "string" &&
    typeof value.reason === "string" &&
    typeof value.branch === "string" &&
    typeof value.createdAt === "string"
  );
}

function isStringRecord(value: unknown): value is Record<string, string> {
  if (!isRecord(value)) return false;
  return Object.values(value).every((item) => typeof item === "string");
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object";
}
