import { describe, expect, it } from "vitest";
import {
  MAX_IMAGE_BYTES,
  productInputSchema,
  validateImages,
} from "../../src/lib/validation/product";

describe("productInputSchema", () => {
  const valid = {
    title: "Used Calculus Book",
    description: "Good condition, no markings inside.",
    priceCents: "1500",
    stock: "3",
    categoryId: "cat_books_textbooks",
  };

  it("coerces form strings to numbers and defaults to DRAFT", () => {
    const result = productInputSchema.parse(valid);
    expect(result.priceCents).toBe(1500);
    expect(result.stock).toBe(3);
    expect(result.status).toBe("DRAFT");
  });

  it("rejects negative stock and zero price", () => {
    expect(productInputSchema.safeParse({ ...valid, stock: "-1" }).success).toBe(false);
    expect(productInputSchema.safeParse({ ...valid, priceCents: "0" }).success).toBe(false);
  });
});

describe("validateImages", () => {
  it("accepts up to 5 valid images", () => {
    const files = Array.from({ length: 5 }, () => ({ type: "image/png", size: 1000 }));
    expect(validateImages(files)).toEqual([]);
  });

  it("rejects a 6th image, bad type and oversized files", () => {
    expect(validateImages([{ type: "image/png", size: 10 }], 5)).toHaveLength(1);
    expect(validateImages([{ type: "application/pdf", size: 10 }])).toHaveLength(1);
    expect(validateImages([{ type: "image/jpeg", size: MAX_IMAGE_BYTES + 1 }])).toHaveLength(1);
  });
});


