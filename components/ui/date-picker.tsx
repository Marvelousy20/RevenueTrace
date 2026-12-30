"use client";

import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/cn";

const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"] as const;
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

type DatePickerProps = {
  id?: string;
  label?: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  disabled?: boolean;
  name?: string;
  className?: string;
  min?: string;
  max?: string;
  "aria-describedby"?: string;
};

export function DatePicker({
  id,
  label,
  value,
  onChange,
  required,
  disabled,
  name,
  className,
  min,
  max,
  "aria-describedby": ariaDescribedBy,
}: DatePickerProps) {
  const generated = useId();
  const fieldId = id ?? generated;
  const dialogId = `${fieldId}-calendar`;
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const selected = parseIso(value);
  const [open, setOpen] = useState(false);
  const [view, setView] = useState(() => monthFrom(selected ?? parseIso("2026-11-01")!));
  const [focusIso, setFocusIso] = useState(value || "2026-11-01");
  const [todayIso, setTodayIso] = useState("");

  const years = useMemo(() => {
    const values = new Set<number>();
    for (let year = view.year - 10; year <= view.year + 10; year += 1) values.add(year);
    const selectedYear = parseIso(value)?.getUTCFullYear();
    if (selectedYear) values.add(selectedYear);
    return [...values].sort((a, b) => a - b);
  }, [value, view.year]);

  const days = useMemo(() => buildMonthGrid(view.year, view.month), [view.month, view.year]);

  useEffect(() => {
    if (!open) return;
    if (document.activeElement instanceof HTMLSelectElement) return;
    const target =
      gridRef.current?.querySelector<HTMLButtonElement>(`[data-iso="${focusIso}"]`) ??
      gridRef.current?.querySelector<HTMLButtonElement>("[data-iso]");
    target?.focus();
  }, [focusIso, open, view.month, view.year]);

  useEffect(() => {
    if (!open) return;
    function onPointer(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKey(event: globalThis.KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
      }
    }
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function commit(iso: string) {
    if (!isAllowed(iso, min, max)) return;
    onChange(iso);
    setOpen(false);
    triggerRef.current?.focus();
  }

  function moveFocus(next: Date) {
    const iso = toIso(next);
    setFocusIso(iso);
    setView(monthFrom(next));
  }

  function onGridKey(event: KeyboardEvent<HTMLDivElement>) {
    const current = parseIso(focusIso) ?? new Date();
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      moveFocus(addDays(current, -1));
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      moveFocus(addDays(current, 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      moveFocus(addDays(current, -7));
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      moveFocus(addDays(current, 7));
    } else if (event.key === "Home") {
      event.preventDefault();
      moveFocus(addDays(current, -mondayIndex(current)));
    } else if (event.key === "End") {
      event.preventDefault();
      moveFocus(addDays(current, 6 - mondayIndex(current)));
    } else if (event.key === "PageUp") {
      event.preventDefault();
      moveFocus(addMonths(current, event.shiftKey ? -12 : -1));
    } else if (event.key === "PageDown") {
      event.preventDefault();
      moveFocus(addMonths(current, event.shiftKey ? 12 : 1));
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      commit(focusIso);
    }
  }

  const display = selected
    ? selected.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })
    : "Select date";

  return (
    <div ref={rootRef} className={cn("relative", className)}>
      {label ? (
        <label htmlFor={fieldId} className="mb-1.5 block text-sm font-medium text-ink">
          {label}
          {required ? (
            <>
              <span className="text-danger" aria-hidden="true">
                {" "}
                *
              </span>
              <span className="sr-only"> required</span>
            </>
          ) : null}
        </label>
      ) : null}
      {name ? <input type="hidden" name={name} value={value} /> : null}
      <button
        ref={triggerRef}
        id={fieldId}
        type="button"
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={dialogId}
        aria-describedby={ariaDescribedBy}
        onClick={() => {
          if (open) {
            setOpen(false);
            return;
          }
          const today = new Date();
          const next = parseIso(value) ?? today;
          setTodayIso(toIso(today));
          setView(monthFrom(next));
          setFocusIso(value || toIso(next));
          setOpen(true);
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            const today = new Date();
            const next = parseIso(value) ?? today;
            setTodayIso(toIso(today));
            setView(monthFrom(next));
            setFocusIso(value || toIso(next));
            setOpen(true);
          }
        }}
        className={cn(
          "flex h-11 w-full items-center justify-between gap-3 rounded-[12px] border border-line bg-elevated px-3 text-left text-[15px] outline-none focus-visible:border-primary",
          selected ? "text-ink" : "text-placeholder",
          disabled && "cursor-not-allowed opacity-50",
        )}
      >
        <span className="tabular">{display}</span>
        <CalendarIcon />
      </button>

      {open ? (
        <div
          id={dialogId}
          role="dialog"
          aria-modal="true"
          aria-label={label ? `${label} calendar` : "Choose a date"}
          className="absolute z-40 mt-2 w-[min(100%,20.5rem)] rounded-[16px] border border-line bg-elevated p-3 shadow-[0_18px_40px_rgb(16_27_43_/_0.12)]"
        >
          <div className="mb-3 flex items-center gap-2">
            <button
              type="button"
              className="inline-flex h-11 w-11 items-center justify-center rounded-[10px] text-ink hover:bg-muted"
              aria-label="Previous month"
              onClick={() => setView((current) => shiftMonth(current, -1))}
            >
              ‹
            </button>
            <label className="sr-only" htmlFor={`${fieldId}-month`}>
              Month
            </label>
            <select
              id={`${fieldId}-month`}
              value={view.month}
              onChange={(event) => setView((current) => ({ ...current, month: Number(event.target.value) }))}
              className="h-11 min-w-0 flex-1 rounded-[10px] border border-line bg-canvas px-2 text-sm text-ink"
            >
              {MONTHS.map((month, index) => (
                <option key={month} value={index}>
                  {month}
                </option>
              ))}
            </select>
            <label className="sr-only" htmlFor={`${fieldId}-year`}>
              Year
            </label>
            <select
              id={`${fieldId}-year`}
              value={view.year}
              onChange={(event) => setView((current) => ({ ...current, year: Number(event.target.value) }))}
              className="h-11 w-[5.5rem] rounded-[10px] border border-line bg-canvas px-2 text-sm text-ink"
            >
              {years.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
            <button
              type="button"
              className="inline-flex h-11 w-11 items-center justify-center rounded-[10px] text-ink hover:bg-muted"
              aria-label="Next month"
              onClick={() => setView((current) => shiftMonth(current, 1))}
            >
              ›
            </button>
          </div>

          <div className="mb-1 grid grid-cols-7 gap-1 text-center text-xs font-semibold text-secondary">
            {WEEKDAYS.map((day) => (
              <span key={day} className="py-1">
                {day}
              </span>
            ))}
          </div>

          <div ref={gridRef} role="grid" aria-label="Calendar" className="grid grid-cols-7 gap-1" onKeyDown={onGridKey}>
            {days.map((day, index) =>
              day ? (
                <button
                  key={day.iso}
                  type="button"
                  role="gridcell"
                  data-iso={day.iso}
                  tabIndex={day.iso === focusIso ? 0 : -1}
                  aria-selected={day.iso === value}
                  aria-current={day.iso === todayIso ? "date" : undefined}
                  disabled={!isAllowed(day.iso, min, max)}
                  onClick={() => commit(day.iso)}
                  className={cn(
                    "inline-flex h-10 items-center justify-center rounded-[10px] text-sm tabular",
                    day.iso === value ? "bg-primary font-semibold text-on-primary" : "text-ink hover:bg-muted",
                    day.iso === todayIso && day.iso !== value && "border border-line",
                    !isAllowed(day.iso, min, max) && "cursor-not-allowed opacity-40",
                  )}
                >
                  {day.day}
                </button>
              ) : (
                <span key={`empty-${index}`} className="h-10" />
              ),
            )}
          </div>

          <div className="mt-3 flex items-center justify-between gap-2">
            <button
              type="button"
              className="min-h-11 rounded-[10px] px-3 text-sm font-semibold text-primary hover:bg-primary-soft"
              onClick={() => commit(todayIso || toIso(new Date()))}
            >
              Today
            </button>
            {!required ? (
              <button
                type="button"
                className="min-h-11 rounded-[10px] px-3 text-sm font-semibold text-secondary hover:bg-muted"
                onClick={() => {
                  onChange("");
                  setOpen(false);
                  triggerRef.current?.focus();
                }}
              >
                Clear
              </button>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}

function CalendarIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <rect x="2.25" y="3.75" width="13.5" height="12" rx="2" stroke="currentColor" strokeWidth="1.4" />
      <path d="M2.25 7.25h13.5" stroke="currentColor" strokeWidth="1.4" />
      <path d="M6 2.25v3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M12 2.25v3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

function parseIso(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null;
  return date;
}

function toIso(date: Date): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  if (date.getUTCHours() === 0 && date.getUTCMinutes() === 0 && date.getUTCSeconds() === 0 && date.getUTCMilliseconds() === 0) {
    return `${year}-${month}-${day}`;
  }
  const localYear = date.getFullYear();
  const localMonth = String(date.getMonth() + 1).padStart(2, "0");
  const localDay = String(date.getDate()).padStart(2, "0");
  return `${localYear}-${localMonth}-${localDay}`;
}

function monthFrom(date: Date) {
  const iso = toIso(date);
  const parsed = parseIso(iso) ?? date;
  return { year: parsed.getUTCFullYear(), month: parsed.getUTCMonth() };
}

function buildMonthGrid(year: number, month: number) {
  const first = new Date(Date.UTC(year, month, 1));
  const startPad = mondayIndex(first);
  const count = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const cells: Array<{ iso: string; day: number } | null> = [];
  for (let index = 0; index < startPad; index += 1) cells.push(null);
  for (let day = 1; day <= count; day += 1) {
    cells.push({ iso: toIso(new Date(Date.UTC(year, month, day))), day });
  }
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

function mondayIndex(date: Date) {
  return (date.getUTCDay() + 6) % 7;
}

function addDays(date: Date, amount: number) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() + amount));
}

function addMonths(date: Date, amount: number) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + amount, date.getUTCDate()));
}

function shiftMonth(view: { year: number; month: number }, amount: number) {
  const next = new Date(Date.UTC(view.year, view.month + amount, 1));
  return { year: next.getUTCFullYear(), month: next.getUTCMonth() };
}

function isAllowed(iso: string, min?: string, max?: string) {
  if (min && iso < min) return false;
  if (max && iso > max) return false;
  return true;
}
