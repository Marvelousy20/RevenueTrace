import { formatMoney } from "@/lib/domain/money";
import type { BusinessProfile, InvoiceRecord } from "@/lib/domain/types";

export function defaultRecoveryDraft(
  invoice: InvoiceRecord,
  remainingMinor: number,
  profile: BusinessProfile,
): string {
  const amount = formatMoney(remainingMinor, invoice.currency, profile.locale);
  return [
    `Payment statement for ${invoice.reference}`,
    "",
    "This statement lists a balance recorded as confirmed outstanding in the current local workspace.",
    "",
    `Business: ${profile.businessName}`,
    `Customer: ${invoice.customer}`,
    `Reference: ${invoice.reference}`,
    `Record date: ${invoice.date}`,
    `Source: ${invoice.sourceLabel}`,
    invoice.branch ? `Branch: ${invoice.branch}` : "Branch: not recorded",
    `Confirmed outstanding balance: ${amount}`,
    "",
    "Please review this balance against your own records. Reply with the payment reference you want applied, or tell us if any part of the balance is disputed or already covered by an approved adjustment.",
    "",
    "This draft has not been sent. RevenueTrace does not collect payment, generate a payment link, or contact the customer from this workspace.",
  ].join("\n");
}
