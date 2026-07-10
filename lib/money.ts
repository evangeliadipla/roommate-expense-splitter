export const MAX_EXPENSE_AMOUNT_CENTS = 100_000_000;

const DECIMAL_MONEY_PATTERN = /^(\d+)(?:\.(\d{1,2}))?$/;

/**
 * Converts a plain decimal money string to integer cents without using
 * floating-point multiplication. Returns null for malformed, non-positive,
 * or out-of-range values.
 */
export function parseMoneyToCents(value: string): number | null {
  const match = DECIMAL_MONEY_PATTERN.exec(value.trim());

  if (!match) {
    return null;
  }

  const wholePart = match[1];
  const fractionalPart = (match[2] ?? "").padEnd(2, "0");
  const normalizedCents = `${wholePart}${fractionalPart}`.replace(/^0+/, "") || "0";
  const maximumCents = String(MAX_EXPENSE_AMOUNT_CENTS);

  if (
    normalizedCents.length > maximumCents.length ||
    (normalizedCents.length === maximumCents.length &&
      normalizedCents > maximumCents)
  ) {
    return null;
  }

  const cents = Number(normalizedCents);

  return Number.isSafeInteger(cents) && cents > 0 ? cents : null;
}
