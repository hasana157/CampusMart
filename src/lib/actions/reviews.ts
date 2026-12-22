"use server";

import { revalidateTag } from "next/cache";
import { getSession } from "../auth/session";
import { product, products } from "../cache-tags";
import { createReview, hasCompletedPurchase } from "../transactions/reviews";
import { reviewSubmissionSchema, zodFieldErrors } from "../validation/buyer";

export type PostReviewResult =
  | { ok: true; reviewId: string }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

export async function postReview(productId: string, formData: FormData): Promise<PostReviewResult> {
  try {
    const user = await getSession();
    if (!user) return { ok: false, error: "Sign in to review products." };
    if (user.role !== "BUYER") {
      return { ok: false, error: "Only buyers can post reviews." };
    }

    const parsed = reviewSubmissionSchema.safeParse({
      productId,
      rating: formData.get("rating"),
      comment: formData.get("comment") ?? "",
    });
    if (!parsed.success) {
      return {
        ok: false,
        error: "Check your review details.",
        fieldErrors: zodFieldErrors(parsed.error),
      };
    }

    if (!(await hasCompletedPurchase(user.id, parsed.data.productId))) {
      return {
        ok: false,
        error: "You can review a product after completing an order that includes it.",
      };
    }

    const result = await createReview(
      user.id,
      parsed.data.productId,
      parsed.data.rating,
      parsed.data.comment,
    );
    if (!result.ok) return result;

    revalidateTag(product(parsed.data.productId), { expire: 0 });
    revalidateTag(products, { expire: 0 });
    return result;
  } catch (error) {
    console.error("postReview failed", error);
    return { ok: false, error: "Unable to post this review. Please try again." };
  }
}
