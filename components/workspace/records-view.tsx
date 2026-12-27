"use client";

import { useState, type FormEvent } from "react";
import { useWorkspace } from "@/components/workspace/workspace-app";
import { DataTable, type Column } from "@/components/ui/data-table";
import { Dialog } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Field } from "@/components/ui/field";
import { Notice, PageHeader } from "@/components/ui/page-header";
import { Select } from "@/components/ui/select";
import { CurrencyAmount } from "@/components/ui/currency-amount";
import { currencies, isKnownCurrency } from "@/lib/currencies";
import { formatBytes, formatCalendarDate } from "@/lib/format";
import { parseRecordsCsv } from "@/lib/domain/csv-import";
import { parseMoneyToMinor } from "@/lib/domain/money";
import { isIsoDate, newId } from "@/lib/domain/validation";
import type { CashOrigin, FileMeta, InvoiceKind, InvoiceRecord, PaymentChannel, PaymentRecord } from "@/lib/domain/types";

const tabs = [
  { id: "invoices", label: "Invoices" },
  { id: "sales", label: "Sales" },
  { id: "bank", label: "Bank transactions" },
  { id: "gateway", label: "Gateway settlements" },
  { id: "receipts", label: "Receipts" },
  { id: "delivery", label: "Delivery evidence" },
] as const;

type TabId = (typeof tabs)[number]["id"];

const mimeByExtension: Record<string, string[]> = {
  ".csv": ["text/csv", "application/csv", "text/plain", "application/vnd.ms-excel"],
  ".pdf": ["application/pdf"],
  ".xlsx": ["application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"],
};

export function RecordsView() {
  const { state, dispatch } = useWorkspace();
  const profile = state.profile;
  const [tab, setTab] = useState<TabId>("invoices");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [fileError, setFileError] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, setPending] = useState<{ kind: "invoice" | "payment" | "delivery" | "files"; id?: string; label: string } | null>(null);
  const [form, setForm] = useState({
    reference: "",
    party: "",
    amount: "",
    currency: profile?.reportingCurrency ?? "",
    date: "",
    sourceLabel: "",
    branch: "",
    origin: "",
    relatedReference: "",
    description: "",
  });

  if (!profile) return null;
  const locale = profile.locale;
  const commercial = tab === "invoices" || tab === "sales";
  const payment = tab === "bank" || tab === "gateway" || tab === "receipts";

  function update(field: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function onFiles(list: FileList | null) {
    if (!list) return;
    const messages: string[] = [];
    const accepted: FileMeta[] = [];
    const seen = new Set(state.files.map((file) => file.name));
    let importedInvoices = 0;
    let importedPayments = 0;
    for (const file of list) {
      if (seen.has(file.name)) {
        messages.push(`${file.name} is already listed.`);
        continue;
      }
      const problem = fileProblem(file, state.files);
      if (problem) {
        messages.push(problem);
        continue;
      }
      seen.add(file.name);
      accepted.push({
        id: newId(),
        name: file.name,
        size: file.size,
        type: file.type,
        lastModified: file.lastModified,
        addedAt: new Date().toISOString(),
      });
      if (file.name.toLowerCase().endsWith(".csv")) {
        try {
          const parsed = parseRecordsCsv(await file.text());
          if (parsed.errors.length) messages.push(`${file.name}: ${parsed.errors.join(" ")}`);
          if (parsed.invoices.length || parsed.payments.length) {
            dispatch({ type: "import-records", invoices: parsed.invoices, payments: parsed.payments });
            importedInvoices += parsed.invoices.length;
            importedPayments += parsed.payments.length;
          }
        } catch {
          messages.push(`${file.name} could not be read.`);
        }
      }
    }
    if (accepted.length) dispatch({ type: "add-files", files: accepted });
    setFileError(messages.join(" "));
    if (importedInvoices || importedPayments) {
      setStatus(`Imported ${importedInvoices} invoice${importedInvoices === 1 ? "" : "s"} and ${importedPayments} payment${importedPayments === 1 ? "" : "s"} from CSV.`);
    } else if (accepted.length) {
      setStatus(`${accepted.length} file ${accepted.length === 1 ? "name" : "names"} kept. CSV contents are imported; other file types keep metadata only.`);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    const reference = form.reference.trim();
    if (reference.length < 1 || reference.length > 80) nextErrors.reference = "Enter a reference of 1 to 80 characters.";
    if (!isIsoDate(form.date)) nextErrors.date = "Enter a valid date between 1990 and 2100.";

    if (commercial || payment) {
      if (!isKnownCurrency(form.currency)) nextErrors.currency = "Select a currency.";
      const parsed = isKnownCurrency(form.currency) ? parseMoneyToMinor(form.amount, form.currency) : { ok: false as const, error: "Select a currency." };
      if (!parsed.ok) nextErrors.amount = parsed.error;
      if (form.party.trim().length < 1 || form.party.trim().length > 120) nextErrors.party = "Enter the customer or payer name.";
      if (form.sourceLabel.trim().length < 1 || form.sourceLabel.trim().length > 80) nextErrors.sourceLabel = "Enter a source label.";
      if (payment && form.origin !== "prior_receipt" && form.origin !== "new_cash") nextErrors.origin = "Select whether this is a prior receipt or new cash.";
      const duplicate = commercial ? state.invoices.some((invoice) => invoice.reference === reference) : false;
      if (reference && duplicate) nextErrors.reference = "An invoice or sale with this reference already exists.";
      setErrors(nextErrors);
      if (Object.keys(nextErrors).length || !parsed.ok) return;
      const now = new Date().toISOString();
      if (commercial) {
        dispatch({
          type: "add-invoice",
          invoice: {
            id: newId(),
            kind: tab === "sales" ? "sale" : "invoice",
            reference,
            customer: form.party.trim(),
            amountMinor: parsed.minor,
            currency: form.currency,
            date: form.date,
            sourceLabel: form.sourceLabel.trim(),
            branch: form.branch,
            createdAt: now,
          },
        });
        setStatus(tab === "sales" ? "Sales record added to this session." : "Invoice added to this session.");
      } else {
        dispatch({
          type: "add-payment",
          payment: {
            id: newId(),
            channel: channelFor(tab),
            reference,
            payer: form.party.trim(),
            amountMinor: parsed.minor,
            currency: form.currency,
            date: form.date,
            sourceLabel: form.sourceLabel.trim(),
            branch: form.branch,
            origin: form.origin as CashOrigin,
            createdAt: now,
          },
        });
        setStatus("Payment added to this session.");
      }
    } else {
      if (form.description.trim().length < 3) nextErrors.description = "Describe the delivery evidence.";
      if (state.deliveryEvidence.some((item) => item.reference === reference)) nextErrors.reference = "A delivery record with this reference already exists.";
      setErrors(nextErrors);
      if (Object.keys(nextErrors).length) return;
      dispatch({
        type: "add-delivery",
        record: {
          id: newId(),
          reference,
          relatedReference: form.relatedReference.trim(),
          date: form.date,
          description: form.description.trim(),
          branch: form.branch,
          createdAt: new Date().toISOString(),
        },
      });
      setStatus("Delivery evidence added to this session.");
    }

    setForm((current) => ({
      ...current,
      reference: "",
      party: "",
      amount: "",
      sourceLabel: "",
      origin: "",
      relatedReference: "",
      description: "",
    }));
    setErrors({});
  }

  const rows = visibleRows(tab, state, query);
  const columns = columnsFor(tab, locale, (id, label, kind) => setPending({ kind, id, label }));

  return (
    <div>
      <PageHeader title="Records" lede="Enter the rows you want to reconcile, or import a CSV of invoices and payments. Files stay on this device." />
      <Notice>CSV files are read on this device and imported into the workspace. PDF and XLSX files keep the name, size and type only.</Notice>

      <section className="mt-4 rounded-[14px] border border-line bg-surface p-4">
        <h2 className="text-sm font-semibold">Statement files</h2>
        <p className="mt-1 text-sm leading-6 text-secondary">CSV import expects record_type, reference, party, date, currency and amount. PDF or XLSX keep metadata only.</p>
        <input
          type="file"
          accept=".csv,.pdf,.xlsx,text/csv,application/pdf,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
          multiple
          onChange={(event) => {
            onFiles(event.target.files);
            event.target.value = "";
          }}
          className="mt-3 block w-full text-sm file:mr-3 file:min-h-11 file:rounded-xl file:border-0 file:bg-primary file:px-3 file:text-sm file:font-semibold file:text-white"
        />
        {fileError ? (
          <p role="alert" className="mt-2 text-sm text-danger">
            {fileError}
          </p>
        ) : null}
        {state.files.length === 0 ? (
          <p className="mt-3 text-sm text-secondary">No files listed.</p>
        ) : (
          <ul className="mt-3 divide-y divide-line">
            {state.files.map((file) => (
              <li key={file.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                <span className="min-w-0">
                  <span className="block truncate font-medium">{file.name}</span>
                  <span className="text-secondary">
                    {formatBytes(file.size)} · {file.type || "Type not provided by the browser"}
                  </span>
                </span>
                <button type="button" className="min-h-11 shrink-0 font-semibold text-danger" onClick={() => dispatch({ type: "remove-file", id: file.id })}>
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
        {state.files.length > 0 ? (
          <button type="button" className="mt-2 min-h-11 text-sm font-semibold text-secondary" onClick={() => setPending({ kind: "files", label: "all listed files" })}>
            Reset file list
          </button>
        ) : null}
      </section>

      <div role="tablist" aria-label="Record types" className="mt-5 flex gap-2 overflow-x-auto">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            className={`min-h-11 shrink-0 rounded-xl px-3 text-sm font-semibold ${tab === item.id ? "bg-indigo-soft text-ink" : "text-secondary"}`}
            onClick={() => {
              setTab(item.id);
              setErrors({});
              setQuery("");
            }}
          >
            {item.label}
          </button>
        ))}
      </div>

      <form onSubmit={submit} noValidate className="mt-4 grid gap-4 rounded-[14px] border border-line bg-surface p-4 md:grid-cols-2">
        <Field label="Reference" required value={form.reference} onChange={(event) => update("reference", event.target.value)} error={errors.reference} />
        <Field label="Date" required type="date" value={form.date} onChange={(event) => update("date", event.target.value)} error={errors.date} />
        {commercial || payment ? (
          <>
            <Field label={commercial ? "Customer" : "Payer"} required value={form.party} onChange={(event) => update("party", event.target.value)} error={errors.party} />
            <Field label="Amount" required inputMode="decimal" value={form.amount} onChange={(event) => update("amount", event.target.value)} error={errors.amount} hint="Positive amount in the selected currency." />
            <CurrencyField value={form.currency} onChange={(value) => update("currency", value)} error={errors.currency} />
            <Field label="Source label" required value={form.sourceLabel} onChange={(event) => update("sourceLabel", event.target.value)} error={errors.sourceLabel} hint="Name the ledger, statement or channel." />
          </>
        ) : (
          <>
            <Field label="Related invoice reference" value={form.relatedReference} onChange={(event) => update("relatedReference", event.target.value)} className="md:col-span-2" />
            <Field label="Description" required value={form.description} onChange={(event) => update("description", event.target.value)} error={errors.description} className="md:col-span-2" />
          </>
        )}
        {payment ? (
          <Select label="Cash origin" required value={form.origin} onChange={(event) => update("origin", event.target.value)} error={errors.origin} hint="Prior receipts do not count as new recovery when allocated.">
            <option value="">Select origin</option>
            <option value="prior_receipt">Prior receipt — already received</option>
            <option value="new_cash">New cash — collected after the balance was confirmed</option>
          </Select>
        ) : null}
        {profile.branches.length > 0 ? (
          <Select label="Branch" value={form.branch} onChange={(event) => update("branch", event.target.value)}>
            <option value="">Unassigned</option>
            {profile.branches.map((branch) => (
              <option key={branch} value={branch}>
                {branch}
              </option>
            ))}
          </Select>
        ) : null}
        <div className="md:col-span-2">
          <button type="submit" className="inline-flex min-h-11 items-center rounded-xl bg-primary px-4 text-sm font-semibold text-white">
            {submitLabel(tab)}
          </button>
          <p role="status" className="mt-2 text-sm" aria-live="polite">
            {status}
          </p>
        </div>
      </form>

      <div className="mt-5">
        <label className="mb-3 block text-sm font-medium" htmlFor="record-search">
          Search
          <input id="record-search" value={query} onChange={(event) => setQuery(event.target.value)} className="mt-1 h-11 w-full max-w-sm rounded-xl border border-line px-3 text-sm" />
        </label>
        {sourceCount(tab, state) === 0 ? (
          <EmptyState title={emptyCopy(tab)} />
        ) : rows.length === 0 ? (
          <EmptyState title="No records match this search." />
        ) : (
          <DataTable rows={rows} columns={columns} getRowId={(row) => row.id} caption={`${labelFor(tab)} in this session`} />
        )}
      </div>

      <Dialog open={Boolean(pending)} title="Remove from this session" onClose={() => setPending(null)}>
        <p className="text-sm leading-6 text-secondary">
          {pending?.kind === "files"
            ? "This clears every file name and size. File contents were never stored."
            : `Remove ${pending?.label ?? "this record"}. Allocations and adjustments tied to it are removed, and balances are recalculated.`}
        </p>
        <div className="mt-4 flex gap-2">
          <button
            type="button"
            className="min-h-11 rounded-xl bg-danger px-4 text-sm font-semibold text-white"
            onClick={() => {
              if (!pending) return;
              if (pending.kind === "files") dispatch({ type: "reset-files" });
              if (pending.kind === "invoice" && pending.id) dispatch({ type: "remove-invoice", id: pending.id });
              if (pending.kind === "payment" && pending.id) dispatch({ type: "remove-payment", id: pending.id });
              if (pending.kind === "delivery" && pending.id) dispatch({ type: "remove-delivery", id: pending.id });
              setStatus("Removed from this session.");
              setPending(null);
            }}
          >
            Remove
          </button>
          <button type="button" className="min-h-11 rounded-xl border border-line px-4 text-sm font-semibold" onClick={() => setPending(null)}>
            Cancel
          </button>
        </div>
      </Dialog>
    </div>
  );
}

function CurrencyField({ value, onChange, error }: { value: string; onChange: (value: string) => void; error?: string }) {
  return (
    <Select label="Currency" required value={value} onChange={(event) => onChange(event.target.value)} error={error}>
      {currencies.map((item) => (
        <option key={item.code} value={item.code}>
          {item.code} — {item.name}
        </option>
      ))}
    </Select>
  );
}

type Row = { id: string; cells: Record<string, string>; amount?: { minor: number; currency: string } };

function visibleRows(tab: TabId, state: ReturnType<typeof useWorkspace>["state"], query: string): Row[] {
  const needle = query.trim().toLowerCase();
  const match = (values: string[]) => !needle || values.join(" ").toLowerCase().includes(needle);
  if (tab === "invoices" || tab === "sales") {
    const kind: InvoiceKind = tab === "sales" ? "sale" : "invoice";
    return state.invoices
      .filter((invoice) => invoice.kind === kind && match([invoice.reference, invoice.customer, invoice.sourceLabel, invoice.branch]))
      .map((invoice) => ({
        id: invoice.id,
        amount: { minor: invoice.amountMinor, currency: invoice.currency },
        cells: {
          reference: invoice.reference,
          party: invoice.customer,
          date: invoice.date,
          source: invoice.sourceLabel,
          branch: invoice.branch || "Unassigned",
          currency: invoice.currency,
        },
      }));
  }
  if (tab === "delivery") {
    return state.deliveryEvidence
      .filter((item) => match([item.reference, item.relatedReference, item.description, item.branch]))
      .map((item) => ({
        id: item.id,
        cells: {
          reference: item.reference,
          related: item.relatedReference || "—",
          date: item.date,
          description: item.description,
          branch: item.branch || "Unassigned",
        },
      }));
  }
  const channel = channelFor(tab);
  return state.payments
    .filter((payment) => payment.channel === channel && match([payment.reference, payment.payer, payment.sourceLabel, payment.branch]))
    .map((payment) => ({
      id: payment.id,
      amount: { minor: payment.amountMinor, currency: payment.currency },
      cells: {
        reference: payment.reference,
        party: payment.payer,
        date: payment.date,
        source: payment.sourceLabel,
        origin: payment.origin === "new_cash" ? "New cash" : "Prior receipt",
        branch: payment.branch || "Unassigned",
        currency: payment.currency,
      },
    }));
}

function columnsFor(tab: TabId, locale: string, onRemove: (id: string, label: string, kind: "invoice" | "payment" | "delivery") => void): Column<Row>[] {
  const kind = tab === "delivery" ? "delivery" : tab === "invoices" || tab === "sales" ? "invoice" : "payment";
  const text = (id: string, header: string): Column<Row> => ({
    id,
    header,
    sortValue: (row) => row.cells[id] ?? "",
    cell: (row) => row.cells[id],
  });
  const base: Column<Row>[] = [text("reference", "Reference"), text("date", "Date")];
  if (tab === "delivery") {
    base.push(text("related", "Related reference"), text("description", "Description"), text("branch", "Branch"));
  } else {
    base.push(
      text("party", tab === "invoices" || tab === "sales" ? "Customer" : "Payer"),
      {
        id: "amount",
        header: "Amount",
        align: "right",
        sortValue: (row) => row.amount?.minor ?? 0,
        cell: (row) => (row.amount ? <CurrencyAmount minor={row.amount.minor} currency={row.amount.currency} locale={locale} /> : "—"),
      },
      text("source", "Source"),
    );
    if (tab !== "invoices" && tab !== "sales") base.push(text("origin", "Origin"));
    base.push(text("branch", "Branch"));
  }
  base[1] = {
    ...base[1],
    cell: (row) => formatCalendarDate(row.cells.date, locale),
  };
  base.push({
    id: "remove",
    header: "Action",
    cell: (row) => (
      <button type="button" className="min-h-11 font-semibold text-danger" onClick={() => onRemove(row.id, row.cells.reference, kind)}>
        Remove
      </button>
    ),
  });
  return base;
}

function sourceCount(tab: TabId, state: { invoices: InvoiceRecord[]; payments: PaymentRecord[]; deliveryEvidence: { id: string }[] }): number {
  if (tab === "invoices") return state.invoices.filter((invoice) => invoice.kind === "invoice").length;
  if (tab === "sales") return state.invoices.filter((invoice) => invoice.kind === "sale").length;
  if (tab === "delivery") return state.deliveryEvidence.length;
  return state.payments.filter((payment) => payment.channel === channelFor(tab)).length;
}

function channelFor(tab: TabId): PaymentChannel {
  if (tab === "gateway") return "gateway";
  if (tab === "receipts") return "receipt";
  return "bank";
}

function submitLabel(tab: TabId): string {
  if (tab === "sales") return "Add sales record";
  if (tab === "invoices") return "Add invoice";
  if (tab === "delivery") return "Add delivery evidence";
  if (tab === "gateway") return "Add settlement";
  if (tab === "receipts") return "Add receipt";
  return "Add bank transaction";
}

function labelFor(tab: TabId): string {
  return tabs.find((item) => item.id === tab)?.label ?? "Records";
}

function emptyCopy(tab: TabId): string {
  if (tab === "invoices") return "No invoices added. Add an invoice to start matching payments.";
  if (tab === "sales") return "No sales records added. Add a sales record if it belongs in gross recorded sales.";
  if (tab === "bank") return "No bank transactions added. Add one to allocate it against an invoice.";
  if (tab === "gateway") return "No gateway settlements added. Add a payout, fee or refund reference.";
  if (tab === "receipts") return "No receipts added. Add a receipt that is not already on a bank or gateway row.";
  return "No delivery evidence added. Add a delivery reference when a payment uses it instead of an invoice number.";
}

function fileProblem(file: File, existing: FileMeta[]): string | null {
  const extension = file.name.includes(".") ? file.name.slice(file.name.lastIndexOf(".")).toLowerCase() : "";
  if (!mimeByExtension[extension]) return `${file.name} is not a CSV, PDF or XLSX file.`;
  if (file.type && file.type !== "application/octet-stream" && !mimeByExtension[extension].includes(file.type)) {
    return `${file.name} has a file type that does not match its extension.`;
  }
  if (existing.some((item) => item.name === file.name)) return `${file.name} is already listed.`;
  return null;
}
