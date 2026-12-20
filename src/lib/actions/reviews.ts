"use server";

import { z } from "zod";

const postReviewSchema = z.object({
  productId: z.string(),
  body: z.string(),
});

export type PostReviewResult = { ok: true } | { ok: false; error: string };

export async function postReview(productId: string, formData: FormData): Promise<PostReviewResult> {
  // TODO: Validate input and create the review.
  postReviewSchema.parse({ productId, body: formData.get("body") ?? "" });
  return { ok: false, error: "Not implemented" };
}
