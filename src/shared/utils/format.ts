/**
 * Formats a numeric amount as Bangladeshi Taka (BDT).
 * Uses the ৳ symbol with comma grouping and up to two decimal places.
 */
export function formatCurrency(amount: number): string {
  const formatted = new Intl.NumberFormat('en-US', {
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  }).format(amount);
  return `৳${formatted}`;
}

/**
 * Formats an amount with an explicit leading sign.
 * Positive values get a "+" prefix, negative values get a "-" prefix.
 * Zero is rendered without a sign.
 */
export function formatSignedCurrency(amount: number): string {
  const abs = formatCurrency(Math.abs(amount));
  if (amount > 0) return `+${abs}`;
  if (amount < 0) return `-${abs}`;
  return abs;
}