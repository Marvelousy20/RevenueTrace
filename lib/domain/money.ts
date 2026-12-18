import { currencyExponent } from "@/lib/currencies";

const MAX_SAFE = BigInt(Number.MAX_SAFE_INTEGER);

export type MoneyParse =
  | { ok: true; minor: number }
  | { ok: false; error: string };

export function parseMoneyToMinor(
  input: string,
  currency: string,
  options?: { allowZero?: boolean },
): MoneyParse {
  const trimmed = input.trim().replace(/,/g, "");
  if (!trimmed) return { ok: false, error: "Enter an amount." };
  if (/[eE+]/.test(trimmed) || trimmed.includes("-")) {
    return { ok: false, error: "Enter a positive decimal amount without a sign." };
  }
  if (!/^\d+(\.\d+)?$/.test(trimmed)) {
    return { ok: false, error: "Use digits and an optional decimal point." };
  }

  const exponent = currencyExponent(currency);
  const [whole, fraction = ""] = trimmed.split(".");
  if (fraction.length > exponent) {
    return {
      ok: false,
      error:
        exponent === 0
          ? `${currency} does not use decimal places.`
          : `Use at most ${exponent} decimal place${exponent === 1 ? "" : "s"} for ${currency}.`,
    };
  }

  const digits = `${whole}${fraction.padEnd(exponent, "0")}`.replace(/^0+(?=\d)/, "");
  const minor = BigInt(digits || "0");
  const zero = BigInt(0);
  if (minor < zero || (minor === zero && !options?.allowZero)) {
    return { ok: false, error: "Enter an amount greater than zero." };
  }
  if (minor > MAX_SAFE) return { ok: false, error: "That amount is too large to validate safely." };
  return { ok: true, minor: Number(minor) };
}

export function addMinor(left: number, right: number): number {
  if (!Number.isSafeInteger(left) || !Number.isSafeInteger(right)) {
    throw new Error("Monetary amounts must be safe integers.");
  }
  const sum = left + right;
  if (!Number.isSafeInteger(sum)) throw new Error("Monetary amount overflow.");
  return sum;
}

export function subtractMinor(left: number, right: number): number {
  if (!Number.isSafeInteger(left) || !Number.isSafeInteger(right)) {
    throw new Error("Monetary amounts must be safe integers.");
  }
  const difference = left - right;
  if (!Number.isSafeInteger(difference)) throw new Error("Monetary amount overflow.");
  return difference;
}

export function sumMinor(values: number[]): number {
  return values.reduce((total, value) => addMinor(total, value), 0);
}

export function minorToDecimal(minor: number, currency: string): string {
  const exponent = currencyExponent(currency);
  const negative = minor < 0;
  const absolute = Math.abs(minor);
  const scale = 10 ** exponent;
  const whole = Math.trunc(absolute / scale);
  const fraction = absolute % scale;
  const body =
    exponent === 0 ? String(whole) : `${whole}.${String(fraction).padStart(exponent, "0")}`;
  return negative ? `-${body}` : body;
}

export function decimalSeparator(locale: string): string {
  const part = new Intl.NumberFormat(locale).formatToParts(1.1).find((item) => item.type === "decimal");
  return part?.value ?? ".";
}

export function formatMinor(minor: number, currency: string, locale: string): string {
  const exponent = currencyExponent(currency);
  const negative = minor < 0;
  const absolute = Math.abs(minor);
  const scale = 10 ** exponent;
  const whole = Math.trunc(absolute / scale);
  const fraction = absolute % scale;
  const grouped = new Intl.NumberFormat(locale, {
    maximumFractionDigits: 0,
    useGrouping: true,
  }).format(whole);
  const body =
    exponent === 0
      ? grouped
      : `${grouped}${decimalSeparator(locale)}${String(fraction).padStart(exponent, "0")}`;
  return negative ? `-${body}` : body;
}

export function formatMoney(minor: number, currency: string, locale: string): string {
  return `${currency} ${formatMinor(minor, currency, locale)}`;
}
