import { beforeEach, describe, expect, it, vi } from "vitest";
import { OrderStatus } from "@prisma/client";

const mocks = vi.hoisted(() => ({
  orderItemFindFirst: vi.fn(),
}));

vi.mock("../../../src/lib/db", () => ({
  prisma: {
    orderItem: { findFirst: mocks.orderItemFindFirst },
  },
}));

import { hasCompletedPurchase } from "../../../src/lib/transactions/reviews";

describe("review eligibility", () => {
  beforeEach(() => {
    mocks.orderItemFindFirst.mockReset();
  });

  it("requires a completed order item for this buyer and product", async () => {
    mocks.orderItemFindFirst.mockResolvedValue({ id: "item-1" });

    await expect(hasCompletedPurchase("buyer-1", "product-1")).resolves.toBe(true);
    expect(mocks.orderItemFindFirst).toHaveBeenCalledWith({
      where: {
        productId: "product-1",
        order: { is: { buyerId: "buyer-1", status: OrderStatus.COMPLETED } },
      },
      select: { id: true },
    });
  });

  it("rejects buyers without a matching completed order", async () => {
    mocks.orderItemFindFirst.mockResolvedValue(null);

    await expect(hasCompletedPurchase("buyer-1", "product-1")).resolves.toBe(false);
  });
});
