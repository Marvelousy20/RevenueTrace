import { describe, expect, it } from "vitest";
import { addMinor, formatMinor, minorToDecimal, parseMoneyToMinor, subtractMinor } from "@/lib/domain/money";

describe("parseMoneyToMinor", () => {
  it("converts decimal strings in minor units", () => {
    expect(parseMoneyToMinor("10.20", "USD")).toEqual({ ok: true, minor: 1020 });
    expect(parseMoneyToMinor("10", "USD")).toEqual({ ok: true, minor: 1000 });
    expect(parseMoneyToMinor("10.2", "USD")).toEqual({ ok: true, minor: 1020 });
    expect(parseMoneyToMinor("1.234", "BHD")).toEqual({ ok: true, minor: 1234 });
    expect(parseMoneyToMinor("1500", "JPY")).toEqual({ ok: true, minor: 1500 });
  });

  it("rejects values that would be unsafe to validate", () => {
    expect(parseMoneyToMinor("10.201", "USD").ok).toBe(false);
    expect(parseMoneyToMinor("10.2", "JPY").ok).toBe(false);
    expect(parseMoneyToMinor("1e2", "USD").ok).toBe(false);
    expect(parseMoneyToMinor("-5", "USD").ok).toBe(false);
    expect(parseMoneyToMinor("0", "EUR").ok).toBe(false);
    expect(parseMoneyToMinor("10.2.3", "USD").ok).toBe(false);
    expect(parseMoneyToMinor("", "USD").ok).toBe(false);
  });

  it("adds and subtracts integers only", () => {
    expect(addMinor(320, 210)).toBe(530);
    expect(subtractMinor(85000000, 78000000)).toBe(7000000);
    expect(formatMinor(1020, "USD", "en-US")).toBe("10.20");
    expect(formatMinor(1234, "BHD", "en-US")).toBe("1.234");
    expect(minorToDecimal(81600000, "USD")).toBe("816000.00");
  });
});
