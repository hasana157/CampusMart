import { beforeEach, describe, expect, it, vi } from "vitest";
import { OrderStatus } from "@prisma/client";

const mocks = vi.hoisted(() => ({
  orderFindFirst: vi.fn(),
  reviewFindUnique: vi.fn(),
  wishlistFindUnique: vi.fn(),
}));

vi.mock("../../../src/lib/db", () => ({
  prisma: {
    order: { findFirst: mocks.orderFindFirst },
    review: { findUnique: mocks.reviewFindUnique },
    wishlistItem: { findUnique: mocks.wishlistFindUnique },
  },
}));

import { getBuyerProductState } from "../../../src/lib/queries/buyer";

describe("getBuyerProductState", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("performs three user-scoped reads and returns wishlist and review eligibility", async () => {
    mocks.wishlistFindUnique.mockResolvedValue({ productId: "product-1" });
    mocks.orderFindFirst.mockResolvedValue({ id: "completed-order-1" });
    mocks.reviewFindUnique.mockResolvedValue(null);

    await expect(getBuyerProductState("buyer-1", "product-1")).resolves.toEqual({
      wishlisted: true,
      canReview: true,
      existingReview: null,
    });

    expect(mocks.wishlistFindUnique).toHaveBeenCalledWith({
      where: { userId_productId: { userId: "buyer-1", productId: "product-1" } },
      select: { productId: true },
    });
    expect(mocks.orderFindFirst).toHaveBeenCalledWith({
      where: {
        buyerId: "buyer-1",
        status: OrderStatus.COMPLETED,
        items: { some: { productId: "product-1" } },
      },
      select: { id: true },
    });
    expect(mocks.reviewFindUnique).toHaveBeenCalledWith({
      where: { productId_userId: { productId: "product-1", userId: "buyer-1" } },
      select: { rating: true, body: true },
    });
  });

  it("does not allow review without a completed order and maps the buyer's own review", async () => {
    mocks.wishlistFindUnique.mockResolvedValue(null);
    mocks.orderFindFirst.mockResolvedValue(null);
    mocks.reviewFindUnique.mockResolvedValue({ rating: 4, body: "Useful item." });

    await expect(getBuyerProductState("buyer-1", "product-1")).resolves.toEqual({
      wishlisted: false,
      canReview: false,
      existingReview: { rating: 4, comment: "Useful item." },
    });
  });
});
