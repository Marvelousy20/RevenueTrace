"use client";

import { useState } from "react";
import { useGuestAccess } from "@/components/guest/guest-access";
import { TrashIcon } from "@/components/ui/icons";
import { useWorkspace } from "@/components/workspace/workspace-app";
import { DataTable, type Column } from "@/components/ui/data-table";
import { EmptyState } from "@/components/ui/empty-state";
import { Notice, PageHeader } from "@/components/ui/page-header";
import { CurrencyAmount } from "@/components/ui/currency-amount";
import { formatCalendarDate } from "@/lib/format";
import type { InvoiceKind, InvoiceRecord, PaymentChannel, PaymentRecord } from "@/lib/domain/types";

const tabs = [
  { id: "invoices", label: "Invoices" },
  { id: "sales", label: "Sales" },
  { id: "bank", label: "Bank transactions" },
  { id: "gateway", label: "Gateway settlements" },
  { id: "receipts", label: "Receipts" },
  { id: "delivery", label: "Delivery evidence" },
] as const;

type TabId = (typeof tabs)[number]["id"];

export function RecordsView({ section = "all" }: { section?: "invoices" | "payments" | "all" }) {
  const { state } = useWorkspace();
  const { restrict } = useGuestAccess();
  const profile = state.profile;
  const visibleTabs = tabs.filter((item) => {
    if (section === "invoices") return item.id === "invoices" || item.id === "sales";
    if (section === "payments") return item.id === "bank" || item.id === "gateway" || item.id === "receipts";
    return true;
  });
  const [tab, setTab] = useState<TabId>(section === "payments" ? "bank" : "invoices");
  const [query, setQuery] = useState("");

  if (!profile) return null;
  const locale = profile.locale;
  const rows = visibleRows(tab, state, query);
  const columns = columnsFor(tab, locale, () => restrict("Removing sample records is limited in the guest workspace. Reset the session in Settings to restore the original sample ledger."));

  return (
    <div>
      <PageHeader
        title={section === "payments" ? "Payments and transactions" : section === "invoices" ? "Invoices" : "Records"}
        lede="These labelled sample records belong to Northline Trading. Explore them here. Importing your own files needs a full account."
      />
      <Notice>Guest sessions use sample invoices, bank transactions and settlements. They do not store a permanent customer ledger.</Notice>

      <section className="mt-4 rounded-[14px] border border-line bg-surface p-4">
        <h2 className="text-sm font-semibold">Import financial files</h2>
        <p className="mt-1 text-sm leading-6 text-secondary">CSV, PDF and spreadsheet import is reserved for full product access.</p>
        <button
          type="button"
          className="mt-3 inline-flex min-h-11 items-center rounded-xl border border-line px-4 text-sm font-semibold"
          onClick={() => restrict("Importing your own financial files needs a full account.")}
        >
          Import files
        </button>
      </section>

      <div role="tablist" aria-label="Record types" className="mt-5 flex gap-2 overflow-x-auto">
        {visibleTabs.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            className={`min-h-11 shrink-0 rounded-xl px-3 text-sm font-semibold ${tab === item.id ? "bg-indigo-soft text-ink" : "text-secondary"}`}
            onClick={() => {
              setTab(item.id);
              setQuery("");
            }}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="mt-4 rounded-[14px] border border-line bg-surface p-4">
        <h2 className="text-sm font-semibold">Add a record</h2>
        <p className="mt-1 text-sm leading-6 text-secondary">The guest workspace is preloaded with sample records. Adding your own invoices or payments needs a full account.</p>
        <button
          type="button"
          className="mt-3 inline-flex min-h-11 items-center rounded-xl bg-primary px-4 text-sm font-semibold text-on-primary"
          onClick={() => restrict("Adding your own invoices or payments needs a full account.")}
        >
          Add a record
        </button>
      </div>

      <div className="mt-5">
        <label className="mb-3 block text-sm font-medium" htmlFor="record-search">
          Search
          <input id="record-search" value={query} onChange={(event) => setQuery(event.target.value)} className="mt-1 h-11 w-full max-w-sm rounded-xl border border-line bg-surface px-3 text-sm" />
        </label>
        {sourceCount(tab, state) === 0 ? (
          <EmptyState title={emptyCopy(tab)} />
        ) : rows.length === 0 ? (
          <EmptyState title="No records match this search." />
        ) : (
          <DataTable rows={rows} columns={columns} getRowId={(row) => row.id} caption={`${labelFor(tab)} in this session`} />
        )}
      </div>
    </div>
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

function columnsFor(tab: TabId, locale: string, onRemove: () => void): Column<Row>[] {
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
    cell: () => (
      <button
        type="button"
        aria-label="Remove"
        title="Remove"
        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-danger hover:bg-danger-soft"
        onClick={onRemove}
      >
        <TrashIcon />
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

function labelFor(tab: TabId): string {
  return tabs.find((item) => item.id === tab)?.label ?? "Records";
}

function emptyCopy(tab: TabId): string {
  if (tab === "invoices") return "No sample invoices are loaded.";
  if (tab === "sales") return "No sample sales records are loaded.";
  if (tab === "bank") return "No sample bank transactions are loaded.";
  if (tab === "gateway") return "No sample gateway settlements are loaded.";
  if (tab === "receipts") return "No sample receipts are loaded.";
  return "No sample delivery evidence is loaded.";
}
