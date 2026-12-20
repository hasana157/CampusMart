import { describe, expect, it } from "vitest";
import { loginSchema, registerSchema } from "../../src/lib/validation/auth";
import { reservationSchema } from "../../src/lib/validation/order";
import {
  MAX_IMAGE_BYTES,
  productInputSchema,
  validateImages,
} from "../../src/lib/validation/product";
import { reviewInputSchema } from "../../src/lib/validation/review";

describe("registerSchema", () => {
  const valid = { name: "Ali Khan", email: "  ALI@Example.com ", password: "Secret123" };

  it("normalises email and defaults role to BUYER", () => {
    const result = registerSchema.parse(valid);
    expect(result.email).toBe("ali@example.com");
    expect(result.role).toBe("BUYER");
  });

  it("never allows self-registering as ADMIN", () => {
    expect(registerSchema.safeParse({ ...valid, role: "ADMIN" }).success).toBe(false);
  });

  it("rejects weak passwords", () => {
    expect(registerSchema.safeParse({ ...valid, password: "short1" }).success).toBe(false);
    expect(registerSchema.safeParse({ ...valid, password: "onlyletters" }).success).toBe(false);
    expect(registerSchema.safeParse({ ...valid, password: "12345678" }).success).toBe(false);
  });
});

describe("loginSchema", () => {
  it("sanitises a malicious next parameter", () => {
    const result = loginSchema.parse({ email: "a@b.com", password: "x", next: "https://evil.com" });
    expect(result.next).toBe("/account");
  });
});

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

describe("reviewInputSchema", () => {
  it("accepts a rating from form data and trims the body", () => {
    const result = reviewInputSchema.parse({ rating: "5", body: "  Great seller!  " });
    expect(result).toEqual({ rating: 5, body: "Great seller!" });
  });

  it("rejects ratings outside 1 to 5", () => {
    expect(reviewInputSchema.safeParse({ rating: "6", body: "Great seller!" }).success).toBe(false);
    expect(reviewInputSchema.safeParse({ rating: "0", body: "Great seller!" }).success).toBe(false);
  });
});

describe("reservationSchema", () => {
  it("accepts a sensible quantity", () => {
    expect(reservationSchema.safeParse({ productId: "p1", qty: 2 }).success).toBe(true);
  });

  it("rejects zero, fractional and excessive quantities", () => {
    expect(reservationSchema.safeParse({ productId: "p1", qty: 0 }).success).toBe(false);
    expect(reservationSchema.safeParse({ productId: "p1", qty: 1.5 }).success).toBe(false);
    expect(reservationSchema.safeParse({ productId: "p1", qty: 11 }).success).toBe(false);
  });
});
