import { addMinor, subtractMinor } from "@/lib/domain/money";

export interface CalculatorFigures {
  gross: number | null;
  collections: number | null;
  outstanding: number | null;
  unallocated: number | null;
  adjustments: number | null;
  unresolved: number | null;
}

export interface CalculatorExplanation {
  gap: number | null;
  explained: number | null;
  remainder: number | null;
  netSales: number | null;
  balanced: boolean | null;
}

export function explainCalculator(input: CalculatorFigures): CalculatorExplanation {
  const gap =
    input.gross !== null && input.collections !== null ? subtractMinor(input.gross, input.collections) : null;
  const parts = [input.outstanding, input.unallocated, input.adjustments, input.unresolved];
  const explained = parts.every((part) => part !== null)
    ? parts.reduce<number>((total, part) => addMinor(total, part ?? 0), 0)
    : null;
  const remainder = gap !== null && explained !== null ? subtractMinor(gap, explained) : null;
  const netSales =
    input.gross !== null && input.adjustments !== null ? subtractMinor(input.gross, input.adjustments) : null;
  return {
    gap,
    explained,
    remainder,
    netSales,
    balanced: remainder === null ? null : remainder === 0,
  };
}

export interface MovementProjection {
  collections: number;
  outstanding: number;
  unallocated: number;
  newRecovery: number;
}

export function projectMovement(input: {
  collections: number;
  outstanding: number;
  unallocated: number;
  priorAllocation: number;
  priorHitsOutstanding: boolean;
  newCash: number;
}): { ok: true; projection: MovementProjection } | { ok: false; errors: string[] } {
  const errors: string[] = [];
  if (input.priorAllocation < 0 || input.newCash < 0) errors.push("Movement amounts cannot be negative.");
  if (input.priorAllocation > input.unallocated) {
    errors.push("Prior-receipt allocation cannot exceed unallocated receipts.");
  }
  if (input.priorHitsOutstanding && input.priorAllocation > input.outstanding) {
    errors.push("That allocation is larger than confirmed outstanding.");
  }
  if (errors.length) return { ok: false, errors };

  const outstandingAfterPrior = input.priorHitsOutstanding
    ? subtractMinor(input.outstanding, input.priorAllocation)
    : input.outstanding;
  if (input.newCash > outstandingAfterPrior) {
    return { ok: false, errors: ["New cash cannot exceed the confirmed outstanding balance it is applied to."] };
  }

  return {
    ok: true,
    projection: {
      collections: addMinor(addMinor(input.collections, input.priorAllocation), input.newCash),
      outstanding: subtractMinor(outstandingAfterPrior, input.newCash),
      unallocated: subtractMinor(input.unallocated, input.priorAllocation),
      newRecovery: input.newCash,
    },
  };
}
