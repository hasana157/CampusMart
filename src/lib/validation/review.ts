import { z } from "zod";

export const reviewInputSchema = z.object({
  rating: z.coerce.number().int().min(1, "Choose a rating").max(5, "Rating is 1 to 5"),
  body: z.string().trim().min(5, "Review is too short").max(1000, "Review is too long"),
});

export type ReviewInput = z.infer<typeof reviewInputSchema>;
