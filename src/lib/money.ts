/**
 * Money helpers. All prices are stored as integer cents (priceCents) to avoid
 * floating point errors. Never store or compute with floats.
 */

export type LineItem = { unitPriceCents: number; quantity: number };

/** Total of all line items, in cents. */
export function calcOrderTotal(items: LineItem[]): number {
  return items.reduce((sum, item) => sum + item.unitPriceCents * item.quantity, 0);
}

/** "12.50" -> 1250. Returns null when the input is not a valid positive price. */
export function parsePriceToCents(input: string): number | null {
  const trimmed = input.trim();
  if (!/^\d+(\.\d{1,2})?$/.test(trimmed)) return null;
  const [whole, fraction = ""] = trimmed.split(".");
  const cents = Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
  return cents > 0 ? cents : null;
}

/** 1250 -> "12.50" (plain number, no currency symbol). */
export function centsToDecimal(cents: number): string {
  const sign = cents < 0 ? "-" : "";
  const abs = Math.abs(cents);
  return `${sign}${Math.floor(abs / 100)}.${String(abs % 100).padStart(2, "0")}`;
}

const priceFormatter = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Formats every displayed price as "PKR 3,432.39". */
export function formatPrice(cents: number): string {
  return `PKR ${priceFormatter.format(cents / 100)}`;
}
