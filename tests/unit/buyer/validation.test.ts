import { describe, expect, it } from "vitest";
import {
  reserveProductSchema,
  reviewSubmissionSchema,
  toggleWishlistSchema,
} from "../../../src/lib/validation/buyer";

describe("buyer action validation", () => {
  it("accepts reservation quantities from one through ten only", () => {
    expect(reserveProductSchema.safeParse({ productId: "product-1", qty: 1 }).success).toBe(true);
    expect(reserveProductSchema.safeParse({ productId: "product-1", qty: 10 }).success).toBe(true);
    expect(reserveProductSchema.safeParse({ productId: "product-1", qty: 0 }).success).toBe(false);
    expect(reserveProductSchema.safeParse({ productId: "product-1", qty: 11 }).success).toBe(false);
  });

  it("requires a non-empty product identifier for wishlist toggles", () => {
    expect(toggleWishlistSchema.safeParse({ productId: "product-1" }).success).toBe(true);
    expect(toggleWishlistSchema.safeParse({ productId: "  " }).success).toBe(false);
  });

  it("trims review comments and validates integer star ratings", () => {
    expect(
      reviewSubmissionSchema.parse({
        productId: "product-1",
        rating: "4",
        comment: "  useful item  ",
      }),
    ).toEqual({ productId: "product-1", rating: 4, comment: "useful item" });
    expect(
      reviewSubmissionSchema.parse({
        productId: "product-1",
        rating: "5",
        comment: "  ",
      }).comment,
    ).toBe("");
    expect(
      reviewSubmissionSchema.safeParse({
        productId: "product-1",
        rating: "2.5",
        comment: "",
      }).success,
    ).toBe(false);
    expect(
      reviewSubmissionSchema.safeParse({
        productId: "product-1",
        rating: "5",
        comment: "x".repeat(1001),
      }).success,
    ).toBe(false);
  });
});
