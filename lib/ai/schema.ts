import type {
  AdjustmentRecord,
  AllocationRecord,
  InvoiceClassification,
  InvoiceDecision,
  PaymentClassification,
  PaymentDecision,
} from "@/lib/domain/types";

export const AI_TASKS = [
  "match",
  "reference",
  "names",
  "discrepancy",
  "leakage",
  "recovery",
  "summary",
] as const;

export const AI_SCOPES = ["demo", "guest", "workspace"] as const;

export type AiTask = (typeof AI_TASKS)[number];
export type AiScope = (typeof AI_SCOPES)[number];

export interface AiAssistRequest {
  scope: AiScope;
  task: AiTask;
  currency: string;
  invoices: Array<{ id: string; reference: string; customer: string; amountMinor: number; remainingMinor: number; date: string }>;
  payments: Array<{ id: string; reference: string; payer: string; amountMinor: number; remainingMinor: number; date: string }>;
  metrics: {
    totalInvoicedMinor: number;
    paymentsReceivedMinor: number;
    outstandingMinor: number;
    unallocatedMinor: number;
    reconciliationRate: number;
    discrepancyCount: number;
  };
}

export interface DemoAssistInput {
  scope: "demo" | "guest";
  task: AiTask;
  allocations: AllocationRecord[];
  adjustments: AdjustmentRecord[];
  invoiceDecisions: InvoiceDecision[];
  paymentDecisions: PaymentDecision[];
}

export interface AiAssistResponse {
  source: "live-ai" | "rule-based";
  task: AiTask;
  title: string;
  summary: string;
  findings: string[];
  recommendations: string[];
  limitations: string[];
}

const INVOICE_CLASSIFICATIONS: InvoiceClassification[] = [
  "confirmed_outstanding",
  "unresolved",
  "disputed",
  "review",
  "duplicate",
];
const PAYMENT_CLASSIFICATIONS: PaymentClassification[] = ["duplicate", "disputed", "review"];

export function isAiTask(value: unknown): value is AiTask {
  return typeof value === "string" && (AI_TASKS as readonly string[]).includes(value);
}

export function isAiScope(value: unknown): value is AiScope {
  return typeof value === "string" && (AI_SCOPES as readonly string[]).includes(value);
}

export function validateAssistPayload(
  input: unknown,
): { ok: true; value: DemoAssistInput | AiAssistRequest } | { ok: false; error: string } {
  if (!input || typeof input !== "object") return { ok: false, error: "The request could not be read." };
  const body = input as Record<string, unknown>;
  if (!isAiTask(body.task)) return { ok: false, error: "Choose a supported analysis task." };

  const scope = body.scope === undefined ? "workspace" : body.scope;
  if (!isAiScope(scope)) return { ok: false, error: "Choose a supported analysis scope." };

  if (scope === "demo" || scope === "guest") return validateDemoInput(body, scope);
  return validateWorkspaceRequest(body);
}

export function validateAssistResponse(input: unknown, task: AiTask, source: AiAssistResponse["source"]): AiAssistResponse | null {
  if (!input || typeof input !== "object") return null;
  const body = input as Partial<AiAssistResponse>;
  if (typeof body.title !== "string" || typeof body.summary !== "string") return null;
  if (!isStringArray(body.findings) || !isStringArray(body.recommendations) || !isStringArray(body.limitations)) return null;
  return {
    source,
    task,
    title: body.title.slice(0, 160),
    summary: body.summary.slice(0, 1200),
    findings: body.findings.slice(0, 8).map((item) => item.slice(0, 400)),
    recommendations: body.recommendations.slice(0, 8).map((item) => item.slice(0, 400)),
    limitations: body.limitations.slice(0, 6).map((item) => item.slice(0, 400)),
  };
}

function validateDemoInput(
  body: Record<string, unknown>,
  scope: "demo" | "guest",
): { ok: true; value: DemoAssistInput } | { ok: false; error: string } {
  const allocations = readArray(body.allocations, 40);
  const adjustments = readArray(body.adjustments, 20);
  const invoiceDecisions = readArray(body.invoiceDecisions, 20);
  const paymentDecisions = readArray(body.paymentDecisions, 20);
  if (!allocations || !adjustments || !invoiceDecisions || !paymentDecisions) {
    return { ok: false, error: "Send the current sample demo actions." };
  }

  const parsedAllocations: AllocationRecord[] = [];
  for (const item of allocations) {
    const allocation = readAllocation(item);
    if (!allocation) return { ok: false, error: "A demo allocation could not be read." };
    parsedAllocations.push(allocation);
  }

  const parsedAdjustments: AdjustmentRecord[] = [];
  for (const item of adjustments) {
    const adjustment = readAdjustment(item);
    if (!adjustment) return { ok: false, error: "A demo adjustment could not be read." };
    parsedAdjustments.push(adjustment);
  }

  const parsedInvoiceDecisions: InvoiceDecision[] = [];
  for (const item of invoiceDecisions) {
    const decision = readInvoiceDecision(item);
    if (!decision) return { ok: false, error: "A demo invoice decision could not be read." };
    parsedInvoiceDecisions.push(decision);
  }

  const parsedPaymentDecisions: PaymentDecision[] = [];
  for (const item of paymentDecisions) {
    const decision = readPaymentDecision(item);
    if (!decision) return { ok: false, error: "A demo payment decision could not be read." };
    parsedPaymentDecisions.push(decision);
  }

  return {
    ok: true,
    value: {
      scope,
      task: body.task as AiTask,
      allocations: parsedAllocations,
      adjustments: parsedAdjustments,
      invoiceDecisions: parsedInvoiceDecisions,
      paymentDecisions: parsedPaymentDecisions,
    },
  };
}

function validateWorkspaceRequest(body: Record<string, unknown>): { ok: true; value: AiAssistRequest } | { ok: false; error: string } {
  if (typeof body.currency !== "string" || !/^[A-Z]{3}$/.test(body.currency)) {
    return { ok: false, error: "Enter a currency code." };
  }
  if (!Array.isArray(body.invoices) || !Array.isArray(body.payments) || !body.metrics || typeof body.metrics !== "object") {
    return { ok: false, error: "Send the current records and calculated metrics." };
  }
  if (body.invoices.length > 200 || body.payments.length > 200) {
    return { ok: false, error: "This analysis accepts up to 200 invoices and 200 payments." };
  }

  const invoices = [];
  for (const item of body.invoices) {
    const invoice = readInvoice(item);
    if (!invoice) return { ok: false, error: "An invoice record could not be read." };
    invoices.push(invoice);
  }

  const payments = [];
  for (const item of body.payments) {
    const payment = readPayment(item);
    if (!payment) return { ok: false, error: "A payment record could not be read." };
    payments.push(payment);
  }

  const metrics = readMetrics(body.metrics);
  if (!metrics) return { ok: false, error: "The calculated metrics could not be read." };

  return {
    ok: true,
    value: {
      scope: "workspace",
      task: body.task as AiTask,
      currency: body.currency,
      invoices,
      payments,
      metrics,
    },
  };
}

function readInvoice(input: unknown): AiAssistRequest["invoices"][number] | null {
  if (!input || typeof input !== "object") return null;
  const row = input as Record<string, unknown>;
  if (!isShortText(row.id) || !isShortText(row.reference) || !isShortText(row.customer) || !isIsoDate(row.date)) return null;
  if (!isMinor(row.amountMinor) || !isMinor(row.remainingMinor) || row.remainingMinor > row.amountMinor) return null;
  return {
    id: row.id,
    reference: row.reference,
    customer: row.customer,
    amountMinor: row.amountMinor,
    remainingMinor: row.remainingMinor,
    date: row.date,
  };
}

function readPayment(input: unknown): AiAssistRequest["payments"][number] | null {
  if (!input || typeof input !== "object") return null;
  const row = input as Record<string, unknown>;
  if (!isShortText(row.id) || !isShortText(row.reference) || !isShortText(row.payer) || !isIsoDate(row.date)) return null;
  if (!isMinor(row.amountMinor) || !isMinor(row.remainingMinor) || row.remainingMinor > row.amountMinor) return null;
  return {
    id: row.id,
    reference: row.reference,
    payer: row.payer,
    amountMinor: row.amountMinor,
    remainingMinor: row.remainingMinor,
    date: row.date,
  };
}

function readMetrics(input: unknown): AiAssistRequest["metrics"] | null {
  if (!input || typeof input !== "object") return null;
  const row = input as Record<string, unknown>;
  if (
    !isMinor(row.totalInvoicedMinor) ||
    !isMinor(row.paymentsReceivedMinor) ||
    !isMinor(row.outstandingMinor) ||
    !isMinor(row.unallocatedMinor) ||
    !isMinor(row.discrepancyCount) ||
    typeof row.reconciliationRate !== "number" ||
    !Number.isFinite(row.reconciliationRate) ||
    row.reconciliationRate < 0 ||
    row.reconciliationRate > 100
  ) {
    return null;
  }
  return {
    totalInvoicedMinor: row.totalInvoicedMinor,
    paymentsReceivedMinor: row.paymentsReceivedMinor,
    outstandingMinor: row.outstandingMinor,
    unallocatedMinor: row.unallocatedMinor,
    reconciliationRate: row.reconciliationRate,
    discrepancyCount: row.discrepancyCount,
  };
}

function readAllocation(input: unknown): AllocationRecord | null {
  if (!input || typeof input !== "object") return null;
  const row = input as Record<string, unknown>;
  if (!isShortText(row.id) || !isShortText(row.invoiceId) || !isShortText(row.paymentId) || !isShortText(row.currency, 3)) return null;
  if (!isMinor(row.amountMinor) || row.amountMinor <= 0) return null;
  if (row.decision !== "manual" || typeof row.decidedAt !== "string" || row.decidedAt.length > 40) return null;
  return {
    id: row.id,
    invoiceId: row.invoiceId,
    paymentId: row.paymentId,
    amountMinor: row.amountMinor,
    currency: row.currency,
    decision: "manual",
    decidedAt: row.decidedAt,
  };
}

function readAdjustment(input: unknown): AdjustmentRecord | null {
  if (!input || typeof input !== "object") return null;
  const row = input as Record<string, unknown>;
  if (!isShortText(row.id) || !isShortText(row.invoiceId) || !isShortText(row.currency, 3) || !isIsoDate(row.date)) return null;
  if (!isMinor(row.amountMinor) || row.amountMinor <= 0) return null;
  if (typeof row.reason !== "string" || row.reason.trim().length === 0 || row.reason.length > 240) return null;
  if (typeof row.createdAt !== "string" || row.createdAt.length > 40) return null;
  return {
    id: row.id,
    invoiceId: row.invoiceId,
    amountMinor: row.amountMinor,
    currency: row.currency,
    reason: row.reason,
    date: row.date,
    createdAt: row.createdAt,
  };
}

function readInvoiceDecision(input: unknown): InvoiceDecision | null {
  if (!input || typeof input !== "object") return null;
  const row = input as Record<string, unknown>;
  if (!isShortText(row.invoiceId) || typeof row.classification !== "string") return null;
  if (!INVOICE_CLASSIFICATIONS.includes(row.classification as InvoiceClassification)) return null;
  if (typeof row.reason !== "string" || row.reason.length > 240) return null;
  if (typeof row.decidedAt !== "string" || row.decidedAt.length > 40) return null;
  return {
    invoiceId: row.invoiceId,
    classification: row.classification as InvoiceClassification,
    reason: row.reason,
    decidedAt: row.decidedAt,
  };
}

function readPaymentDecision(input: unknown): PaymentDecision | null {
  if (!input || typeof input !== "object") return null;
  const row = input as Record<string, unknown>;
  if (!isShortText(row.paymentId) || typeof row.classification !== "string") return null;
  if (!PAYMENT_CLASSIFICATIONS.includes(row.classification as PaymentClassification)) return null;
  if (typeof row.reason !== "string" || row.reason.length > 240) return null;
  if (typeof row.decidedAt !== "string" || row.decidedAt.length > 40) return null;
  return {
    paymentId: row.paymentId,
    classification: row.classification as PaymentClassification,
    reason: row.reason,
    decidedAt: row.decidedAt,
  };
}

function readArray(value: unknown, max: number): unknown[] | null {
  if (value === undefined) return [];
  if (!Array.isArray(value) || value.length > max) return null;
  return value;
}

function isShortText(value: unknown, max = 80): value is string {
  return typeof value === "string" && value.trim().length > 0 && value.length <= max;
}

function isIsoDate(value: unknown): value is string {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);
}

function isMinor(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}
