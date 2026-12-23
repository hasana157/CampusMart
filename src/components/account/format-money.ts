import { formatPrice } from "@/lib/money";

export function formatPriceCents(priceCents: number): string {
  return formatPrice(priceCents);
}
