/**
 * Format a number as USD with USA locale (e.g. 1500 → "1,500.00", 500 → "500.00").
 * Use for all currency/amount displays across the app.
 */
export function formatUsd(
  amount: number,
  options?: { minimumFractionDigits?: number; maximumFractionDigits?: number }
): string {
  const minFrac = options?.minimumFractionDigits ?? 2;
  const maxFrac = options?.maximumFractionDigits ?? 2;
  const value = Number(amount);
  if (!Number.isFinite(value)) return "0.00";
  return value.toLocaleString("en-US", {
    minimumFractionDigits: minFrac,
    maximumFractionDigits: maxFrac,
  });
}

/**
 * Format a price string with a unit so there is always a space between the amount and the unit.
 * e.g. "$500" + "one-time" → "$500 one-time", "$500" + "/year" → "$500 /year"
 * Use when building strings like "$500 one-time" or "$500 / year" to avoid "$500onetime".
 */
export function formatUsdWithUnit(
  amount: number,
  unit: string,
  options?: { minimumFractionDigits?: number; maximumFractionDigits?: number }
): string {
  const formatted = formatUsd(amount, options);
  const trimmed = unit.trim();
  if (!trimmed) return `$${formatted}`;
  return `$${formatted} ${trimmed}`;
}

/**
 * Ensures there is a space between a dollar amount (or number) and following letters.
 * e.g. "$500onetime" → "$500 onetime", "$500one-time" → "$500 one-time", "$1,500/year" → "$1,500 /year"
 * Use on any string that might have number and letters concatenated (e.g. from API or user content).
 */
export function ensureSpaceAfterAmount(text: string): string {
  if (typeof text !== "string" || !text) return text;
  return text.replace(/(\$[\d,\.]+)([a-zA-Z\/\-])/g, "$1 $2");
}
