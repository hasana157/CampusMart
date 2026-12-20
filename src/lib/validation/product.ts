import { z } from "zod";

export const MAX_IMAGES_PER_PRODUCT = 5;
export const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // 2 MB
export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

/** Vendor create/edit product form (values arrive as strings from FormData). */
export const productInputSchema = z.object({
  title: z.string().trim().min(3, "Title is too short").max(120, "Title is too long"),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters")
    .max(5000, "Description is too long"),
  priceCents: z.coerce
    .number()
    .int("Price must be a whole number of cents")
    .min(1, "Price must be greater than zero")
    .max(100_000_000, "Price is too high"),
  stock: z.coerce
    .number()
    .int("Stock must be a whole number")
    .min(0, "Stock cannot be negative")
    .max(100_000, "Stock is too high"),
  categoryId: z.string().min(1, "Choose a category"),
  status: z.enum(["DRAFT", "PUBLISHED"]).default("DRAFT"),
});

export type ProductInput = z.infer<typeof productInputSchema>;

export type ImageLike = { type: string; size: number };

/**
 * Validates a batch of uploaded images. Returns a list of human readable errors
 * (empty list means everything is valid). Kept pure so it is easy to unit test.
 */
export function validateImages(files: ImageLike[], alreadyStored = 0): string[] {
  const errors: string[] = [];
  if (alreadyStored + files.length > MAX_IMAGES_PER_PRODUCT) {
    errors.push(`A product can have at most ${MAX_IMAGES_PER_PRODUCT} images`);
  }
  files.forEach((file, index) => {
    const n = index + 1;
    if (!(ALLOWED_IMAGE_TYPES as readonly string[]).includes(file.type)) {
      errors.push(`Image ${n}: only JPEG, PNG or WebP files are allowed`);
    }
    if (file.size <= 0) {
      errors.push(`Image ${n}: file is empty`);
    } else if (file.size > MAX_IMAGE_BYTES) {
      errors.push(`Image ${n}: must be 2 MB or smaller`);
    }
  });
  return errors;
}
