import { describe, expect, it } from "vitest";
import { productInputSchema, validateImages } from "../../src/lib/validation/product";

describe("product input", () => {
  it("coerces form values and defaults to draft", () => {
    expect(productInputSchema.parse({ title: "Textbook", description: "Good campus textbook condition", priceCents: "1200", stock: "2", categoryId: "books" })).toMatchObject({ priceCents: 1200, stock: 2, status: "DRAFT" });
  });
  it("rejects non-positive prices and negative stock", () => {
    expect(productInputSchema.safeParse({ title: "Textbook", description: "Good campus textbook condition", priceCents: "0", stock: "2", categoryId: "books" }).success).toBe(false);
    expect(productInputSchema.safeParse({ title: "Textbook", description: "Good campus textbook condition", priceCents: "1200", stock: "-1", categoryId: "books" }).success).toBe(false);
  });
});

describe("image validation", () => {
  it("accepts supported formats within the 2 MB and five image limits", () => {
    expect(validateImages([{ type: "image/jpeg", size: 100 }, { type: "image/png", size: 100 }, { type: "image/webp", size: 100 }])).toEqual([]);
  });
  it("rejects unsupported formats, oversized files, and more than five images", () => {
    expect(validateImages([{ type: "image/gif", size: 100 }])).toHaveLength(1);
    expect(validateImages([{ type: "image/png", size: 2 * 1024 * 1024 + 1 }])).toHaveLength(1);
    expect(validateImages([{ type: "image/png", size: 10 }], 5)).toHaveLength(1);
  });
});
