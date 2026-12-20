"use server";

import { z } from "zod";

const toggleWishlistSchema = z.object({
  productId: z.string(),
});

export type ToggleWishlistResult = { ok: true } | { ok: false; error: string };

export async function toggleWishlist(productId: string): Promise<ToggleWishlistResult> {
  // TODO: Validate input and toggle the wishlist item.
  toggleWishlistSchema.parse({ productId });
  return { ok: false, error: "Not implemented" };
}
