"use client";

import { useMemo, useState } from "react";
import { explainCalculator, projectMovement } from "@/lib/domain/calculator";
import { formatMoney, parseMoneyToMinor } from "@/lib/domain/money";
import { currencies } from "@/lib/currencies";

const fields = [
  ["gross", "Gross recorded sales"],
  ["collections", "Recognised collections"],
  ["outstanding", "Confirmed outstanding"],
  ["unallocated", "Unallocated receipts"],
  ["adjustments", "Documented adjustments"],
  ["unresolved", "Unresolved differences"],
] as const;

type FieldId = (typeof fields)[number][0];

export function GapCalculator() {
  const [currency, setCurrency] = useState("");
  const [values, setValues] = useState<Record<FieldId, string>>({
    gross: "",
    collections: "",
    outstanding: "",
    unallocated: "",
    adjustments: "",
    unresolved: "",
  });
  const [prior, setPrior] = useState("");
  const [fresh, setFresh] = useState("");
  const [hitsOutstanding, setHitsOutstanding] = useState(false);

  const parsed = useMemo(() => parseFields(values, currency), [currency, values]);

  const explanation = explainCalculator({
    gross: parsed.values.gross,
    collections: parsed.values.collections,
    outstanding: parsed.values.outstanding,
    unallocated: parsed.values.unallocated,
    adjustments: parsed.values.adjustments,
    unresolved: parsed.values.unresolved,
  });

  const movement = useMemo(() => {
    if (!currency) return null;
    if (!prior.trim() && !fresh.trim()) return null;
    if (
      parsed.values.collections === null ||
      parsed.values.outstanding === null ||
      parsed.values.unallocated === null
    ) {
      return { ok: false as const, errors: ["Enter collections, confirmed outstanding and unallocated receipts before projecting a movement."] };
    }
    const priorAmount = prior.trim() ? parseMoneyToMinor(prior, currency, { allowZero: true }) : { ok: true as const, minor: 0 };
    const freshAmount = fresh.trim() ? parseMoneyToMinor(fresh, currency, { allowZero: true }) : { ok: true as const, minor: 0 };
    if (!priorAmount.ok) return { ok: false as const, errors: [priorAmount.error] };
    if (!freshAmount.ok) return { ok: false as const, errors: [freshAmount.error] };
    return projectMovement({
      collections: parsed.values.collections,
      outstanding: parsed.values.outstanding,
      unallocated: parsed.values.unallocated,
      priorAllocation: priorAmount.minor,
      priorHitsOutstanding: hitsOutstanding,
      newCash: freshAmount.minor,
    });
  }, [currency, fresh, hitsOutstanding, parsed.values.collections, parsed.values.outstanding, parsed.values.unallocated, prior]);

  return (
    <div className="rounded-[14px] border border-line bg-surface">
      <div className="grid gap-4 border-b border-line p-4 md:grid-cols-[220px_1fr] md:p-5">
        <label className="text-sm font-medium" htmlFor="calc-currency">
          Currency
          <select
            id="calc-currency"
            value={currency}
            onChange={(event) => setCurrency(event.target.value)}
            className="mt-1.5 h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm"
          >
            <option value="">Select a currency</option>
            {currencies.map((item) => (
              <option key={item.code} value={item.code}>
                {item.code} — {item.name}
              </option>
            ))}
          </select>
        </label>
        <p className="self-end text-sm leading-6 text-secondary">
          Leave a field blank if you do not know it. Blank is unknown, not zero. Amounts stay in the currency you select and are not converted.
        </p>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3">
        {fields.map(([id, label]) => (
          <label key={id} className="border-b border-line px-4 py-3 text-sm lg:border-r lg:[&:nth-child(3n)]:border-r-0">
            <span className="font-medium text-ink">{label}</span>
            <input
              inputMode="decimal"
              value={values[id]}
              onChange={(event) => setValues((current) => ({ ...current, [id]: event.target.value }))}
              className="mt-1.5 h-11 w-full rounded-xl border border-line px-3 font-mono text-sm outline-none focus-visible:border-primary"
              aria-invalid={parsed.errors[id] ? true : undefined}
              aria-describedby={parsed.errors[id] ? `${id}-error` : undefined}
            />
            {parsed.errors[id] ? (
              <span id={`${id}-error`} role="alert" className="mt-1 block text-sm text-danger">
                {parsed.errors[id]}
              </span>
            ) : null}
          </label>
        ))}
      </div>
      <dl className="grid gap-px bg-line sm:grid-cols-2 lg:grid-cols-4">
        <Result term="Gap" formula="Gross − recognised collections" value={money(explanation.gap, currency)} />
        <Result term="Explained" formula="Outstanding + unallocated + adjustments + unresolved" value={money(explanation.explained, currency)} />
        <Result term="Remainder" formula="Gap − explained" value={money(explanation.remainder, currency)} note={explanation.balanced === null ? undefined : explanation.balanced ? "The entered categories balance." : "The entered categories do not balance."} />
        <Result term="Net sales" formula="Gross − documented adjustments" value={money(explanation.netSales, currency)} />
      </dl>
      <div className="border-t border-line p-4 md:p-5">
        <p className="text-sm font-semibold text-ink">Project a movement</p>
        <p className="mt-1 max-w-3xl text-sm leading-6 text-secondary">
          Allocating a prior receipt increases recognised collections and reduces unallocated receipts. Verified new recovery stays unchanged unless you enter new cash. Confirmed outstanding falls only when the allocation or the new cash is applied to invoices already classified as outstanding.
        </p>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <label className="text-sm font-medium">
            Allocate prior receipts
            <input value={prior} onChange={(event) => setPrior(event.target.value)} inputMode="decimal" className="mt-1.5 h-11 w-full rounded-xl border border-line px-3 font-mono text-sm" />
          </label>
          <label className="text-sm font-medium">
            Collect new cash
            <input value={fresh} onChange={(event) => setFresh(event.target.value)} inputMode="decimal" className="mt-1.5 h-11 w-full rounded-xl border border-line px-3 font-mono text-sm" />
          </label>
        </div>
        <label className="mt-3 flex min-h-11 items-start gap-2 text-sm leading-6">
          <input type="checkbox" className="mt-1 h-4 w-4" checked={hitsOutstanding} onChange={(event) => setHitsOutstanding(event.target.checked)} />
          <span>The prior-receipt allocation is against invoices already classified as confirmed outstanding.</span>
        </label>
        {movement && !movement.ok ? (
          <p role="alert" className="mt-3 text-sm text-danger">
            {movement.errors.join(" ")}
          </p>
        ) : null}
        {movement && movement.ok ? (
          <dl className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Projected label="Collections" value={money(movement.projection.collections, currency)} />
            <Projected label="Confirmed outstanding" value={money(movement.projection.outstanding, currency)} />
            <Projected label="Unallocated receipts" value={money(movement.projection.unallocated, currency)} />
            <Projected label="Verified new recovery" value={money(movement.projection.newRecovery, currency)} />
          </dl>
        ) : null}
      </div>
    </div>
  );
}

function Result({ term, formula, value, note }: { term: string; formula: string; value: string; note?: string }) {
  return (
    <div className="bg-canvas px-4 py-3">
      <dt className="text-sm font-semibold text-ink">{term}</dt>
      <dd className="mt-1 font-mono text-sm text-ink">{value}</dd>
      <p className="mt-1 text-xs leading-5 text-secondary">{formula}</p>
      {note ? <p className="mt-1 text-xs font-medium text-ink">{note}</p> : null}
    </div>
  );
}

function Projected({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-line px-3 py-2">
      <dt className="text-xs text-secondary">{label}</dt>
      <dd className="font-mono text-sm">{value}</dd>
    </div>
  );
}

function money(minor: number | null, currency: string): string {
  if (!currency) return "Select a currency";
  if (minor === null) return "Unknown";
  return formatMoney(minor, currency, "en");
}

function parseFields(values: Record<FieldId, string>, currency: string) {
  const parsedValues = {
    gross: null as number | null,
    collections: null as number | null,
    outstanding: null as number | null,
    unallocated: null as number | null,
    adjustments: null as number | null,
    unresolved: null as number | null,
  };
  const errors: Partial<Record<FieldId, string>> = {};
  if (!currency) return { values: parsedValues, errors };
  for (const [id] of fields) {
    const raw = values[id].trim();
    if (!raw) continue;
    const result = parseMoneyToMinor(raw, currency, { allowZero: true });
    if (!result.ok) errors[id] = result.error;
    else parsedValues[id] = result.minor;
  }
  return { values: parsedValues, errors };
}
