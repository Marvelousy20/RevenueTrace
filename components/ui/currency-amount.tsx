import { formatMoney } from "@/lib/domain/money";
import { cn } from "@/lib/cn";

export function CurrencyAmount({
  minor,
  currency,
  locale,
  className,
}: {
  minor: number;
  currency: string;
  locale: string;
  className?: string;
}) {
  return (
    <span className={cn("font-mono text-sm tabular-nums whitespace-nowrap", className)}>
      {formatMoney(minor, currency, locale)}
    </span>
  );
}

export function FigureValue({
  state,
  minor,
  currency,
  locale,
}: {
  state: "unknown" | "none" | "amount";
  minor: number | null;
  currency: string;
  locale: string;
}) {
  if (state === "none") {
    return <span className="text-base font-semibold text-secondary">None recorded</span>;
  }
  if (state === "unknown" || minor === null) {
    return <span className="text-base font-semibold text-secondary">Unknown</span>;
  }
  return <CurrencyAmount minor={minor} currency={currency} locale={locale} className="text-base font-medium" />;
}
