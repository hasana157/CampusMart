"use server";

import { revalidatePath } from "next/cache";
import { getSession } from "../auth/session";
import { toggleWishlistForUser } from "../transactions/wishlist";
import { toggleWishlistSchema, zodFieldErrors } from "../validation/buyer";

export type ToggleWishlistResult =
  | { ok: true; wishlisted: boolean }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

export async function toggleWishlist(productId: string): Promise<ToggleWishlistResult> {
  try {
    const user = await getSession();
    if (!user) return { ok: false, error: "Sign in to save" };
    if (user.role !== "BUYER") {
      return { ok: false, error: "Only buyers can manage a wishlist." };
    }

    const parsed = toggleWishlistSchema.safeParse({ productId });
    if (!parsed.success) {
      return {
        ok: false,
        error: "Choose a valid product.",
        fieldErrors: zodFieldErrors(parsed.error),
      };
    }

    const result = await toggleWishlistForUser(user.id, parsed.data.productId);
    if (!result.ok) return result;

    revalidatePath("/account/wishlist");
    revalidatePath("/account");
    return result;
  } catch (error) {
    console.error("toggleWishlist failed", error);
    return { ok: false, error: "Unable to update your wishlist. Please try again." };
  }
}
