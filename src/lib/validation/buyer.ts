import { z } from "zod";

const productIdSchema = z.string().trim().min(1, "Choose a product.");
const orderIdSchema = z.string().trim().min(1, "Choose a reservation.");

export const buyerProductStateSchema = z.object({
  productId: productIdSchema.max(191, "Choose a valid product."),
});

export const reserveProductSchema = z.object({
  productId: productIdSchema,
  qty: z.number().int().min(1).max(10),
});

export const toggleWishlistSchema = z.object({
  productId: productIdSchema,
});

export const cancelReservationSchema = z.object({
  orderId: orderIdSchema,
});

export const reviewSubmissionSchema = z.object({
  productId: productIdSchema,
  rating: z.string().regex(/^[1-5]$/, "Choose a rating from 1 to 5.").transform(Number),
  comment: z.string().trim().max(1000, "Comment must be 1000 characters or fewer."),
});

export function zodFieldErrors(error: z.ZodError): Record<string, string> {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const field = issue.path[0];
    if (typeof field === "string" && !fieldErrors[field]) {
      fieldErrors[field] = issue.message;
    }
  }
  return fieldErrors;
}
