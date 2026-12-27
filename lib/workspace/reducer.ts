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
import { validateAllocations } from "@/lib/domain/allocation";
import { initialState } from "@/lib/workspace/state";

export type WorkspaceAction =
  | { type: "hydrate"; state: WorkspaceState }
  | { type: "set-profile"; profile: BusinessProfile }
  | { type: "add-invoice"; invoice: InvoiceRecord }
  | { type: "add-payment"; payment: PaymentRecord }
  | { type: "import-records"; invoices: InvoiceRecord[]; payments: PaymentRecord[] }
  | { type: "add-delivery"; record: DeliveryRecord }
  | { type: "add-files"; files: FileMeta[] }
  | { type: "remove-file"; id: string }
  | { type: "reset-files" }
  | { type: "remove-invoice"; id: string }
  | { type: "remove-payment"; id: string }
  | { type: "remove-delivery"; id: string }
  | { type: "allocate"; allocations: AllocationRecord[] }
  | { type: "undo-allocation"; id: string }
  | { type: "classify-invoice"; decision: InvoiceDecision }
  | { type: "clear-invoice-decision"; invoiceId: string }
  | { type: "classify-payment"; decision: PaymentDecision }
  | { type: "clear-payment-decision"; paymentId: string }
  | { type: "add-adjustment"; adjustment: AdjustmentRecord }
  | { type: "remove-adjustment"; id: string }
  | { type: "add-missing-settlement"; record: MissingSettlement }
  | { type: "remove-missing-settlement"; id: string }
  | { type: "save-draft"; invoiceId: string; text: string }
  | { type: "reset" };

export function workspaceReducer(state: WorkspaceState, action: WorkspaceAction): WorkspaceState {
  switch (action.type) {
    case "hydrate":
      return action.state;
    case "set-profile": {
      const now = new Date().toISOString();
      return touch(
        {
          ...state,
          profile: action.profile,
          sessionStartedAt: state.sessionStartedAt ?? now,
        },
        now,
      );
    }
    case "add-invoice":
      if (state.invoices.some((invoice) => invoice.reference === action.invoice.reference)) return state;
      return touch({ ...state, invoices: [...state.invoices, action.invoice] });
    case "add-payment":
      return touch({ ...state, payments: [...state.payments, action.payment] });
    case "import-records": {
      const invoiceRefs = new Set(state.invoices.map((invoice) => invoice.reference));
      const invoices = action.invoices.filter((invoice) => {
        if (invoiceRefs.has(invoice.reference)) return false;
        invoiceRefs.add(invoice.reference);
        return true;
      });
      return touch({
        ...state,
        invoices: [...state.invoices, ...invoices],
        payments: [...state.payments, ...action.payments],
      });
    }
    case "add-delivery":
      if (state.deliveryEvidence.some((record) => record.reference === action.record.reference)) return state;
      return touch({ ...state, deliveryEvidence: [...state.deliveryEvidence, action.record] });
    case "add-files": {
      const existing = new Set(state.files.map((file) => file.name));
      const files = action.files.filter((file) => !existing.has(file.name));
      return touch({ ...state, files: [...state.files, ...files] });
    }
    case "remove-file":
      return touch({ ...state, files: state.files.filter((file) => file.id !== action.id) });
    case "reset-files":
      return touch({ ...state, files: [] });
    case "remove-invoice":
      return touch({
        ...state,
        invoices: state.invoices.filter((invoice) => invoice.id !== action.id),
        allocations: state.allocations.filter((allocation) => allocation.invoiceId !== action.id),
        adjustments: state.adjustments.filter((adjustment) => adjustment.invoiceId !== action.id),
        invoiceDecisions: state.invoiceDecisions.filter((decision) => decision.invoiceId !== action.id),
        drafts: omitKey(state.drafts, action.id),
      });
    case "remove-payment":
      return touch({
        ...state,
        payments: state.payments.filter((payment) => payment.id !== action.id),
        allocations: state.allocations.filter((allocation) => allocation.paymentId !== action.id),
        paymentDecisions: state.paymentDecisions.filter((decision) => decision.paymentId !== action.id),
      });
    case "remove-delivery":
      return touch({
        ...state,
        deliveryEvidence: state.deliveryEvidence.filter((record) => record.id !== action.id),
      });
    case "allocate": {
      const result = validateAllocations(
        action.allocations.map((allocation) => ({
          invoiceId: allocation.invoiceId,
          paymentId: allocation.paymentId,
          amountMinor: allocation.amountMinor,
        })),
        state,
      );
      if (!result.ok) return state;
      return touch({ ...state, allocations: [...state.allocations, ...action.allocations] });
    }
    case "undo-allocation":
      return touch({ ...state, allocations: state.allocations.filter((allocation) => allocation.id !== action.id) });
    case "classify-invoice":
      return touch({
        ...state,
        invoiceDecisions: [
          ...state.invoiceDecisions.filter((decision) => decision.invoiceId !== action.decision.invoiceId),
          action.decision,
        ],
      });
    case "clear-invoice-decision":
      return touch({
        ...state,
        invoiceDecisions: state.invoiceDecisions.filter((decision) => decision.invoiceId !== action.invoiceId),
      });
    case "classify-payment":
      return touch({
        ...state,
        paymentDecisions: [
          ...state.paymentDecisions.filter((decision) => decision.paymentId !== action.decision.paymentId),
          action.decision,
        ],
      });
    case "clear-payment-decision":
      return touch({
        ...state,
        paymentDecisions: state.paymentDecisions.filter((decision) => decision.paymentId !== action.paymentId),
      });
    case "add-adjustment":
      return touch({ ...state, adjustments: [...state.adjustments, action.adjustment] });
    case "remove-adjustment":
      return touch({ ...state, adjustments: state.adjustments.filter((adjustment) => adjustment.id !== action.id) });
    case "add-missing-settlement":
      return touch({ ...state, missingSettlements: [...state.missingSettlements, action.record] });
    case "remove-missing-settlement":
      return touch({
        ...state,
        missingSettlements: state.missingSettlements.filter((record) => record.id !== action.id),
      });
    case "save-draft":
      return touch({ ...state, drafts: { ...state.drafts, [action.invoiceId]: action.text } });
    case "reset":
      return { ...initialState, updatedAt: new Date().toISOString() };
    default:
      return state;
  }
}

function touch(state: WorkspaceState, at = new Date().toISOString()): WorkspaceState {
  return { ...state, updatedAt: at };
}

function omitKey(record: Record<string, string>, key: string): Record<string, string> {
  const next = { ...record };
  delete next[key];
  return next;
}
