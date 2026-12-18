export type InvoiceKind = "invoice" | "sale";
export type PaymentChannel = "bank" | "gateway" | "receipt";
export type CashOrigin = "prior_receipt" | "new_cash";

export type InvoiceClassification =
  | "confirmed_outstanding"
  | "unresolved"
  | "disputed"
  | "review"
  | "duplicate";

export type PaymentClassification = "duplicate" | "disputed" | "review";

export interface BusinessProfile {
  businessName: string;
  country: string;
  reportingCurrency: string;
  branches: string[];
  locale: string;
  timeZone: string;
}

export interface InvoiceRecord {
  id: string;
  kind: InvoiceKind;
  reference: string;
  customer: string;
  amountMinor: number;
  currency: string;
  date: string;
  sourceLabel: string;
  branch: string;
  createdAt: string;
}

export interface PaymentRecord {
  id: string;
  channel: PaymentChannel;
  reference: string;
  payer: string;
  amountMinor: number;
  currency: string;
  date: string;
  sourceLabel: string;
  branch: string;
  origin: CashOrigin;
  createdAt: string;
}

export interface AllocationRecord {
  id: string;
  invoiceId: string;
  paymentId: string;
  amountMinor: number;
  currency: string;
  decision: "manual";
  decidedAt: string;
}

export interface AdjustmentRecord {
  id: string;
  invoiceId: string;
  amountMinor: number;
  currency: string;
  reason: string;
  date: string;
  createdAt: string;
}

export interface DeliveryRecord {
  id: string;
  reference: string;
  relatedReference: string;
  date: string;
  description: string;
  branch: string;
  createdAt: string;
}

export interface FileMeta {
  id: string;
  name: string;
  size: number;
  type: string;
  lastModified: number;
  addedAt: string;
}

export interface InvoiceDecision {
  invoiceId: string;
  classification: InvoiceClassification;
  reason: string;
  decidedAt: string;
}

export interface PaymentDecision {
  paymentId: string;
  classification: PaymentClassification;
  reason: string;
  decidedAt: string;
}

export interface MissingSettlement {
  id: string;
  amountMinor: number;
  currency: string;
  channel: string;
  date: string;
  reason: string;
  branch: string;
  createdAt: string;
}

export interface WorkspaceState {
  profile: BusinessProfile | null;
  invoices: InvoiceRecord[];
  payments: PaymentRecord[];
  allocations: AllocationRecord[];
  adjustments: AdjustmentRecord[];
  deliveryEvidence: DeliveryRecord[];
  files: FileMeta[];
  invoiceDecisions: InvoiceDecision[];
  paymentDecisions: PaymentDecision[];
  missingSettlements: MissingSettlement[];
  drafts: Record<string, string>;
  updatedAt: string | null;
  sessionStartedAt: string | null;
}

export interface RecordFilter {
  from?: string;
  to?: string;
  branch?: string;
}

export interface AllocationDraft {
  invoiceId: string;
  paymentId: string;
  amountMinor: number;
}
