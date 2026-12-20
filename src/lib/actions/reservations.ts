"use server";

import { z } from "zod";

const reserveProductSchema = z.object({
  productId: z.string(),
  qty: z.number().int().positive(),
});

export type ReserveProductResult = { ok: true } | { ok: false; error: string };

export async function reserveProduct(
  productId: string,
  qty: number,
): Promise<ReserveProductResult> {
  // TODO: Validate input and reserve the product.
  reserveProductSchema.parse({ productId, qty });
  return { ok: false, error: "Not implemented" };
}
