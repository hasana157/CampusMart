import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  orderCount: vi.fn(),
  orderFindMany: vi.fn(),
  orderFindFirst: vi.fn(),
  wishlistCount: vi.fn(),
  wishlistFindMany: vi.fn(),
}));

vi.mock("../../../src/lib/db", () => ({
  prisma: {
    order: {
      count: mocks.orderCount,
      findMany: mocks.orderFindMany,
      findFirst: mocks.orderFindFirst,
    },
    wishlistItem: {
      count: mocks.wishlistCount,
      findMany: mocks.wishlistFindMany,
    },
  },
}));

import {
  getBuyerOrderById,
  getBuyerOrders,
  getBuyerOverview,
  parseOrderStatusFilter,
} from "../../../src/lib/queries/buyer";

describe("buyer queries", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("scopes overview and paginated order queries to the buyer id", async () => {
    mocks.orderCount.mockResolvedValue(0);
    mocks.wishlistCount.mockResolvedValue(0);
    mocks.orderFindMany.mockResolvedValue([]);

    await getBuyerOverview("buyer-1");
    await getBuyerOrders("buyer-1", { status: "all", limit: 10 });

    expect(mocks.orderCount).toHaveBeenNthCalledWith(1, {
      where: { buyerId: "buyer-1", status: { in: ["RESERVED", "CONFIRMED"] } },
    });
    expect(mocks.orderCount).toHaveBeenNthCalledWith(2, {
      where: { buyerId: "buyer-1", status: "COMPLETED" },
    });
    expect(mocks.orderFindMany).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({ where: { buyerId: "buyer-1" } }),
    );
    expect(mocks.orderFindMany).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({ where: { buyerId: "buyer-1" } }),
    );
  });

  it("returns null for an order that is not owned by the buyer", async () => {
    mocks.orderFindFirst.mockResolvedValue(null);

    await expect(getBuyerOrderById("buyer-1", "another-buyers-order")).resolves.toBeNull();
    expect(mocks.orderFindFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: "another-buyers-order", buyerId: "buyer-1" },
      }),
    );
  });

  it.each([undefined, "unknown", ["RESERVED", "COMPLETED"]])(
    "falls back to all orders for an invalid status (%s)",
    (status) => {
      expect(parseOrderStatusFilter(status)).toBe("all");
    },
  );

  it("accepts a schema status filter", () => {
    expect(parseOrderStatusFilter("COMPLETED")).toBe("COMPLETED");
  });
});
