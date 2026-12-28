"use client";

import { useState, type FormEvent } from "react";
import { useWorkspace } from "@/components/workspace/workspace-app";
import { DataTable, type Column } from "@/components/ui/data-table";
import { EmptyState } from "@/components/ui/empty-state";
import { EvidenceDrawer } from "@/components/ui/evidence-drawer";
import { Field } from "@/components/ui/field";
import { PageHeader } from "@/components/ui/page-header";
import { Select } from "@/components/ui/select";
import { StatusLabel, type StatusTone } from "@/components/ui/status-label";
import { CurrencyAmount } from "@/components/ui/currency-amount";
import { currencies } from "@/lib/currencies";
import { deriveExceptions, exceptionCategoryLabels, type ExceptionCategory, type ExceptionRow } from "@/lib/domain/exceptions";
import { parseMoneyToMinor } from "@/lib/domain/money";
import { invoiceRemaining } from "@/lib/domain/reconciliation";
import type { InvoiceClassification, PaymentClassification } from "@/lib/domain/types";
import { isIsoDate, newId } from "@/lib/domain/validation";

const categories: Array<ExceptionCategory | "all"> = [
  "all",
  "unpaid_invoice",
  "unallocated_payment",
  "duplicate_record",
  "missing_settlement",
  "approved_adjustment",
  "unresolved_discrepancy",
  "disputed_balance",
];

export function ExceptionsView() {
  const { state, dispatch } = useWorkspace();
  const profile = state.profile;
  const [category, setCategory] = useState<(typeof categories)[number]>("all");
  const [status, setStatus] = useState("all");
  const [activeId, setActiveId] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [classification, setClassification] = useState("");
  const [formError, setFormError] = useState("");
  const [message, setMessage] = useState("");
  const [showMissing, setShowMissing] = useState(false);
  const [missing, setMissing] = useState({ amount: "", currency: profile?.reportingCurrency ?? "USD", channel: "", date: "", reason: "", branch: "" });
  const [adjustment, setAdjustment] = useState({ amount: "", date: "", reason: "" });

  if (!profile) return null;
  const rows = deriveExceptions(state).filter((row) => (category === "all" || row.category === category) && (status === "all" || row.status === status));
  const active = deriveExceptions(state).find((row) => row.id === activeId) ?? null;

  function open(row: ExceptionRow) {
    setActiveId(row.id);
    setReason("");
    setClassification("");
    setFormError("");
    setAdjustment({ amount: "", date: "", reason: "" });
  }

  function saveClassification(event: FormEvent) {
    event.preventDefault();
    if (!active) return;
    if (reason.trim().length < 8) {
      setFormError("Enter a reason of at least 8 characters.");
      return;
    }
    const now = new Date().toISOString();
    if (active.recordType === "invoice") {
      const value = classification as InvoiceClassification;
      if (!["confirmed_outstanding", "unresolved", "disputed", "review", "duplicate"].includes(value)) {
        setFormError("Select a classification. An open invoice is not confirmed debt until you say so.");
        return;
      }
      if (value === "duplicate") {
        if (state.allocations.some((item) => item.invoiceId === active.recordId) || state.adjustments.some((item) => item.invoiceId === active.recordId)) {
          setFormError("Undo allocations and remove adjustments before marking this invoice as a duplicate.");
          return;
        }
      }
      dispatch({ type: "classify-invoice", decision: { invoiceId: active.recordId, classification: value, reason: reason.trim(), decidedAt: now } });
    } else if (active.recordType === "payment") {
      const value = classification as PaymentClassification;
      if (!["review", "disputed", "duplicate"].includes(value)) {
        setFormError("Select review, disputed or duplicate. An unallocated receipt cannot be confirmed as debt.");
        return;
      }
      if (value === "duplicate" && state.allocations.some((item) => item.paymentId === active.recordId)) {
        setFormError("Undo allocations on this payment before marking it as a duplicate.");
        return;
      }
      dispatch({ type: "classify-payment", decision: { paymentId: active.recordId, classification: value, reason: reason.trim(), decidedAt: now } });
    }
    setMessage("Classification saved in this session.");
    setFormError("");
    setActiveId(null);
  }

  function saveAdjustment(event: FormEvent) {
    event.preventDefault();
    if (!active || active.recordType !== "invoice") return;
    const invoice = state.invoices.find((item) => item.id === active.recordId);
    if (!invoice) return;
    const parsed = parseMoneyToMinor(adjustment.amount, invoice.currency);
    const remaining = invoiceRemaining(invoice, state.allocations, state.adjustments).remaining;
    if (!parsed.ok) return setFormError(parsed.error);
    if (parsed.minor > remaining) return setFormError("The adjustment is larger than the remaining balance.");
    if (!isIsoDate(adjustment.date)) return setFormError("Enter a valid adjustment date.");
    if (adjustment.reason.trim().length < 8) return setFormError("Enter the reason for the approved adjustment.");
    dispatch({
      type: "add-adjustment",
      adjustment: {
        id: newId(),
        invoiceId: invoice.id,
        amountMinor: parsed.minor,
        currency: invoice.currency,
        reason: adjustment.reason.trim(),
        date: adjustment.date,
        createdAt: new Date().toISOString(),
      },
    });
    setMessage("Approved adjustment recorded. It is not recoverable.");
    setActiveId(null);
  }

  function saveMissing(event: FormEvent) {
    event.preventDefault();
    const parsed = parseMoneyToMinor(missing.amount, missing.currency);
    if (!parsed.ok) return setFormError(parsed.error);
    if (missing.channel.trim().length < 2) return setFormError("Name the channel the settlement was expected from.");
    if (!isIsoDate(missing.date)) return setFormError("Enter the expected settlement date.");
    if (missing.reason.trim().length < 8) return setFormError("Describe why the settlement is missing.");
    dispatch({
      type: "add-missing-settlement",
      record: {
        id: newId(),
        amountMinor: parsed.minor,
        currency: missing.currency,
        channel: missing.channel.trim(),
        date: missing.date,
        reason: missing.reason.trim(),
        branch: missing.branch,
        createdAt: new Date().toISOString(),
      },
    });
    setShowMissing(false);
    setFormError("");
    setMessage("Missing settlement noted as unresolved. It was not classified as confirmed debt.");
  }

  const columns: Column<ExceptionRow>[] = [
    { id: "category", header: "Category", sortValue: (row) => row.category, cell: (row) => <StatusLabel tone={toneFor(row.category)}>{exceptionCategoryLabels[row.category]}</StatusLabel> },
    { id: "source", header: "Source", sortValue: (row) => row.sourceLabel, cell: (row) => (<span><span className="block font-medium">{row.sourceLabel}</span><span className="text-xs text-secondary">{row.sourceDetail}</span></span>) },
    { id: "amount", header: "Amount", align: "right", sortValue: (row) => row.amountMinor, cell: (row) => <CurrencyAmount minor={row.amountMinor} currency={row.currency} locale={profile.locale} /> },
    { id: "status", header: "Status", sortValue: (row) => row.status, cell: (row) => statusLabel(row.status) },
    { id: "next", header: "Next action", cell: (row) => row.nextAction },
    { id: "review", header: "Review", cell: (row) => (<button type="button" className="min-h-11 font-semibold text-primary" onClick={() => open(row)}>Open</button>) },
  ];

  return (
    <div>
      <PageHeader
        title="Discrepancies"
        lede="Separate unpaid invoices, unallocated cash, duplicates, missing settlements, adjustments, unresolved differences and disputes. Do not treat an uncertain amount as confirmed debt."
        action={
          <button type="button" className="inline-flex min-h-11 items-center rounded-xl bg-primary px-4 text-sm font-semibold text-on-primary" aria-expanded={showMissing} onClick={() => { setShowMissing((value) => !value); setFormError(""); }}>
            Record a missing settlement
          </button>
        }
      />
      {showMissing ? (
        <form onSubmit={saveMissing} className="mb-4 grid gap-3 rounded-[14px] border border-line bg-surface p-4 md:grid-cols-2">
          <Field label="Amount" required value={missing.amount} onChange={(event) => setMissing({ ...missing, amount: event.target.value })} />
          <Select label="Currency" required value={missing.currency} onChange={(event) => setMissing({ ...missing, currency: event.target.value })}>
            {currencies.map((item) => (
              <option key={item.code} value={item.code}>{item.code}</option>
            ))}
          </Select>
          <Field label="Channel" required value={missing.channel} onChange={(event) => setMissing({ ...missing, channel: event.target.value })} />
          <Field label="Date" required type="date" value={missing.date} onChange={(event) => setMissing({ ...missing, date: event.target.value })} />
          <Field label="Reason" required value={missing.reason} onChange={(event) => setMissing({ ...missing, reason: event.target.value })} className="md:col-span-2" />
          {profile.branches.length > 0 ? (
            <Select label="Branch" value={missing.branch} onChange={(event) => setMissing({ ...missing, branch: event.target.value })}>
              <option value="">Unassigned</option>
              {profile.branches.map((branch) => (
                <option key={branch} value={branch}>{branch}</option>
              ))}
            </Select>
          ) : null}
          <div className="md:col-span-2">
            <button type="submit" className="min-h-11 rounded-xl bg-primary px-4 text-sm font-semibold text-on-primary">Save missing settlement</button>
          </div>
        </form>
      ) : null}
      {formError && showMissing ? <p role="alert" className="mb-3 text-sm text-danger">{formError}</p> : null}
      <p role="status" className="mb-3 text-sm" aria-live="polite">{message}</p>
      <div className="mb-4 grid gap-3 sm:grid-cols-2">
        <Select label="Category" value={category} onChange={(event) => setCategory(event.target.value as (typeof categories)[number])}>
          {categories.map((item) => (
            <option key={item} value={item}>{item === "all" ? "All categories" : exceptionCategoryLabels[item]}</option>
          ))}
        </Select>
        <Select label="Status" value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="all">All statuses</option>
          <option value="open">Open</option>
          <option value="marked_for_review">Marked for review</option>
          <option value="classified">Classified</option>
          <option value="excluded">Excluded</option>
        </Select>
      </div>
      {deriveExceptions(state).length === 0 ? (
        <EmptyState title="No exceptions in this session." body="Add an unpaid invoice, an unallocated payment, an adjustment or a missing settlement note." />
      ) : rows.length === 0 ? (
        <EmptyState title="No exceptions match these filters." />
      ) : (
        <DataTable rows={rows} columns={columns} getRowId={(row) => row.id} caption="Exceptions in this session" />
      )}

      <EvidenceDrawer open={Boolean(active)} title={active?.sourceLabel ?? "Evidence"} onClose={() => setActiveId(null)}>
        {active ? (
          <div className="space-y-4 text-sm leading-6">
            <dl className="space-y-2">
              <div><dt className="text-secondary">Category</dt><dd>{exceptionCategoryLabels[active.category]}</dd></div>
              <div><dt className="text-secondary">Detail</dt><dd>{active.sourceDetail}</dd></div>
              <div><dt className="text-secondary">Amount</dt><dd><CurrencyAmount minor={active.amountMinor} currency={active.currency} locale={profile.locale} /></dd></div>
              <div><dt className="text-secondary">Reason</dt><dd>{active.reason}</dd></div>
              <div><dt className="text-secondary">Next action</dt><dd>{active.nextAction}</dd></div>
            </dl>
            {active.recordType === "invoice" || active.recordType === "payment" ? (
              <form onSubmit={saveClassification} className="space-y-3 border-t border-line pt-3">
                <Select label="Classification" required value={classification} onChange={(event) => setClassification(event.target.value)}>
                  <option value="">Select a classification</option>
                  {active.recordType === "invoice" ? (
                    <>
                      <option value="confirmed_outstanding">Confirmed outstanding</option>
                      <option value="unresolved">Unresolved discrepancy</option>
                      <option value="disputed">Disputed balance</option>
                      <option value="review">Mark for review</option>
                      <option value="duplicate">Duplicate record</option>
                    </>
                  ) : (
                    <>
                      <option value="review">Mark for review</option>
                      <option value="disputed">Disputed receipt</option>
                      <option value="duplicate">Duplicate record</option>
                    </>
                  )}
                </Select>
                <Field label="Reason" required value={reason} onChange={(event) => setReason(event.target.value)} />
                <button type="submit" className="min-h-11 rounded-xl bg-primary px-4 text-sm font-semibold text-on-primary">Save classification</button>
                <button
                  type="button"
                  className="ml-2 min-h-11 rounded-xl border border-line px-4 text-sm font-semibold"
                  onClick={() => {
                    if (active.recordType === "invoice") dispatch({ type: "clear-invoice-decision", invoiceId: active.recordId });
                    if (active.recordType === "payment") dispatch({ type: "clear-payment-decision", paymentId: active.recordId });
                    setMessage("Classification cleared.");
                    setActiveId(null);
                  }}
                >
                  Clear classification
                </button>
              </form>
            ) : null}
            {active.recordType === "invoice" ? (
              <form onSubmit={saveAdjustment} className="space-y-3 border-t border-line pt-3">
                <p className="font-semibold">Record an approved adjustment</p>
                <Field label="Amount" required value={adjustment.amount} onChange={(event) => setAdjustment({ ...adjustment, amount: event.target.value })} />
                <Field label="Date" required type="date" value={adjustment.date} onChange={(event) => setAdjustment({ ...adjustment, date: event.target.value })} />
                <Field label="Reason" required value={adjustment.reason} onChange={(event) => setAdjustment({ ...adjustment, reason: event.target.value })} />
                <button type="submit" className="min-h-11 rounded-xl border border-line px-4 text-sm font-semibold">Save adjustment</button>
              </form>
            ) : null}
            {active.recordType === "adjustment" ? (
              <button type="button" className="min-h-11 font-semibold text-danger" onClick={() => { dispatch({ type: "remove-adjustment", id: active.recordId }); setActiveId(null); setMessage("Adjustment removed."); }}>
                Remove adjustment
              </button>
            ) : null}
            {active.recordType === "missing_settlement" ? (
              <button type="button" className="min-h-11 font-semibold text-danger" onClick={() => { dispatch({ type: "remove-missing-settlement", id: active.recordId }); setActiveId(null); setMessage("Missing settlement note removed."); }}>
                Remove note
              </button>
            ) : null}
            {formError && !showMissing ? <p role="alert" className="text-danger">{formError}</p> : null}
          </div>
        ) : null}
      </EvidenceDrawer>
    </div>
  );
}

function toneFor(category: ExceptionCategory): StatusTone {
  if (category === "unpaid_invoice") return "outstanding";
  if (category === "unallocated_payment") return "unallocated";
  if (category === "approved_adjustment") return "adjustment";
  if (category === "unresolved_discrepancy" || category === "missing_settlement") return "unresolved";
  if (category === "disputed_balance") return "disputed";
  if (category === "duplicate_record") return "duplicate";
  return "neutral";
}

function statusLabel(status: ExceptionRow["status"]): string {
  if (status === "marked_for_review") return "Marked for review";
  if (status === "classified") return "Classified";
  if (status === "excluded") return "Excluded";
  return "Open";
}
