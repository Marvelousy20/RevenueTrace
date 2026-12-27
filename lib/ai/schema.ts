export const AI_TASKS = [
  "match",
  "reference",
  "names",
  "discrepancy",
  "leakage",
  "recovery",
  "summary",
] as const;

export type AiTask = (typeof AI_TASKS)[number];

export interface AiAssistRequest {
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

export interface AiAssistResponse {
  source: "live-ai" | "rule-based";
  task: AiTask;
  title: string;
  summary: string;
  findings: string[];
  recommendations: string[];
  limitations: string[];
}

export function isAiTask(value: unknown): value is AiTask {
  return typeof value === "string" && (AI_TASKS as readonly string[]).includes(value);
}

export function validateAssistRequest(input: unknown): { ok: true; value: AiAssistRequest } | { ok: false; error: string } {
  if (!input || typeof input !== "object") return { ok: false, error: "The request could not be read." };
  const body = input as Partial<AiAssistRequest>;
  if (!isAiTask(body.task)) return { ok: false, error: "Choose a supported analysis task." };
  if (typeof body.currency !== "string" || body.currency.length !== 3) return { ok: false, error: "Enter a currency code." };
  if (!Array.isArray(body.invoices) || !Array.isArray(body.payments) || !body.metrics) {
    return { ok: false, error: "Send the current records and calculated metrics." };
  }
  if (body.invoices.length > 200 || body.payments.length > 200) {
    return { ok: false, error: "This analysis accepts up to 200 invoices and 200 payments." };
  }
  return { ok: true, value: body as AiAssistRequest };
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

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}
