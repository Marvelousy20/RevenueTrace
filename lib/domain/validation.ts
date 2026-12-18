export function isIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  if (year < 1990 || year > 2100) return false;
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

export function newId(): string {
  return crypto.randomUUID();
}

const SENSITIVE_PATTERN =
  /\b(password|passcode|routing number|account number|sort code|card number|cvv|cvc|private key|seed phrase)\b/i;
const LONG_DIGIT_RUN = /(?:\d[ -]?){13,19}/;

export function sensitiveEnquiryText(value: string): string | null {
  if (SENSITIVE_PATTERN.test(value)) {
    return "Remove credentials, account numbers and card details before submitting.";
  }
  if (LONG_DIGIT_RUN.test(value)) {
    return "Remove long number sequences that could be an account or card number.";
  }
  return null;
}
