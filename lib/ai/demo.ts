import { createSampleWorkspace } from "@/lib/demo/sample";
import { validateAllocations } from "@/lib/domain/allocation";
import { dashboardMetrics } from "@/lib/domain/metrics";
import { invoiceRemaining, paymentRemaining } from "@/lib/domain/reconciliation";
import type { WorkspaceState } from "@/lib/domain/types";
import type { AiAssistRequest, DemoAssistInput } from "@/lib/ai/schema";

export function buildDemoAssistRequest(input: DemoAssistInput): { ok: true; value: AiAssistRequest } | { ok: false; error: string } {
  const sample = createSampleWorkspace();
  const invoiceIds = new Set(sample.invoices.map((invoice) => invoice.id));
  const paymentIds = new Set(sample.payments.map((payment) => payment.id));

  let workspace: WorkspaceState = {
    ...sample,
    allocations: [],
    adjustments: [],
    invoiceDecisions: [],
    paymentDecisions: [],
  };

  for (const allocation of input.allocations) {
    if (!invoiceIds.has(allocation.invoiceId) || !paymentIds.has(allocation.paymentId)) {
      return { ok: false, error: "Public demo analysis accepts only the labelled sample records." };
    }
    const check = validateAllocations(
      [{ invoiceId: allocation.invoiceId, paymentId: allocation.paymentId, amountMinor: allocation.amountMinor }],
      workspace,
    );
    if (!check.ok) return { ok: false, error: "Public demo analysis accepts only valid sample allocations." };
    workspace = { ...workspace, allocations: [...workspace.allocations, allocation] };
  }

  for (const adjustment of input.adjustments) {
    const invoice = workspace.invoices.find((item) => item.id === adjustment.invoiceId);
    if (!invoice) return { ok: false, error: "Public demo analysis accepts only the labelled sample records." };
    const remaining = invoiceRemaining(invoice, workspace.allocations, workspace.adjustments).remaining;
    if (adjustment.amountMinor > remaining) {
      return { ok: false, error: "A sample adjustment cannot exceed the remaining invoice balance." };
    }
    workspace = { ...workspace, adjustments: [...workspace.adjustments, adjustment] };
  }

  for (const decision of input.invoiceDecisions) {
    if (!invoiceIds.has(decision.invoiceId)) {
      return { ok: false, error: "Public demo analysis accepts only the labelled sample records." };
    }
  }
  for (const decision of input.paymentDecisions) {
    if (!paymentIds.has(decision.paymentId)) {
      return { ok: false, error: "Public demo analysis accepts only the labelled sample records." };
    }
  }

  workspace = {
    ...workspace,
    invoiceDecisions: input.invoiceDecisions,
    paymentDecisions: input.paymentDecisions,
  };

  const currency = "USD";
  const metrics = dashboardMetrics(workspace, currency);
  return {
    ok: true,
    value: {
      scope: input.scope,
      task: input.task,
      currency,
      invoices: workspace.invoices.map((invoice) => ({
        id: invoice.id,
        reference: invoice.reference,
        customer: invoice.customer,
        amountMinor: invoice.amountMinor,
        remainingMinor: invoiceRemaining(invoice, workspace.allocations, workspace.adjustments).remaining,
        date: invoice.date,
      })),
      payments: workspace.payments.map((payment) => ({
        id: payment.id,
        reference: payment.reference,
        payer: payment.payer,
        amountMinor: payment.amountMinor,
        remainingMinor: paymentRemaining(payment, workspace.allocations).remaining,
        date: payment.date,
      })),
      metrics: {
        totalInvoicedMinor: metrics.totalInvoicedMinor,
        paymentsReceivedMinor: metrics.paymentsReceivedMinor,
        outstandingMinor: metrics.outstandingMinor,
        unallocatedMinor: metrics.unallocatedMinor,
        reconciliationRate: metrics.reconciliationRate,
        discrepancyCount: metrics.discrepancyCount,
      },
    },
  };
}
