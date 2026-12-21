import { beforeEach, describe, expect, it, vi } from "vitest";
import { Role } from "@prisma/client";

const mocks = vi.hoisted(() => ({
  getSession: vi.fn(),
  orderFindFirst: vi.fn(),
  reviewFindUnique: vi.fn(),
  wishlistFindUnique: vi.fn(),
}));

vi.mock("../../../src/lib/auth/session", () => ({
  getSession: mocks.getSession,
}));

vi.mock("../../../src/lib/db", () => ({
  prisma: {
    order: { findFirst: mocks.orderFindFirst },
    review: { findUnique: mocks.reviewFindUnique },
    wishlistItem: { findUnique: mocks.wishlistFindUnique },
  },
}));

import { GET } from "../../../src/app/api/buyer/product-state/route";

function request(productId?: string): Request {
  const url = new URL("http://localhost/api/buyer/product-state");
  if (productId !== undefined) url.searchParams.set("productId", productId);
  return new Request(url);
}

describe("GET /api/buyer/product-state", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mocks.wishlistFindUnique.mockResolvedValue(null);
    mocks.orderFindFirst.mockResolvedValue(null);
    mocks.reviewFindUnique.mockResolvedValue(null);
  });

  it("returns an uncached signed-out state", async () => {
    mocks.getSession.mockResolvedValue(null);

    const response = await GET(request("product-1"));

    expect(response.status).toBe(200);
    expect(response.headers.get("Cache-Control")).toBe("no-store, max-age=0");
    await expect(response.json()).resolves.toEqual({
      user: null,
      wishlisted: false,
      canReview: false,
      existingReview: null,
    });
    expect(mocks.orderFindFirst).not.toHaveBeenCalled();
    expect(mocks.reviewFindUnique).not.toHaveBeenCalled();
    expect(mocks.wishlistFindUnique).not.toHaveBeenCalled();
  });

  it("returns no buyer state for a non-buyer role", async () => {
    mocks.getSession.mockResolvedValue({
      id: "vendor-1",
      name: "Vendor",
      role: Role.VENDOR,
    });

    const response = await GET(request("product-1"));

    await expect(response.json()).resolves.toEqual({
      user: { role: Role.VENDOR },
      wishlisted: false,
      canReview: false,
      existingReview: null,
    });
    expect(mocks.orderFindFirst).not.toHaveBeenCalled();
  });

  it("returns review eligibility for a buyer with a completed order and no review", async () => {
    mocks.getSession.mockResolvedValue({
      id: "buyer-1",
      name: "Buyer",
      role: Role.BUYER,
    });
    mocks.orderFindFirst.mockResolvedValue({ id: "completed-order-1" });

    const response = await GET(request("product-1"));

    await expect(response.json()).resolves.toEqual({
      user: { role: Role.BUYER },
      wishlisted: false,
      canReview: true,
      existingReview: null,
    });
    expect(mocks.orderFindFirst).toHaveBeenCalledWith(
      expect.objectContaining({ where: expect.objectContaining({ buyerId: "buyer-1" }) }),
    );
  });

  it("returns the buyer's existing review and disables another submission", async () => {
    mocks.getSession.mockResolvedValue({
      id: "buyer-1",
      name: "Buyer",
      role: Role.BUYER,
    });
    mocks.wishlistFindUnique.mockResolvedValue({ productId: "product-1" });
    mocks.orderFindFirst.mockResolvedValue({ id: "completed-order-1" });
    mocks.reviewFindUnique.mockResolvedValue({ rating: 5, body: "Great." });

    const response = await GET(request("product-1"));

    await expect(response.json()).resolves.toEqual({
      user: { role: Role.BUYER },
      wishlisted: true,
      canReview: false,
      existingReview: { rating: 5, comment: "Great." },
    });
  });

  it("does not allow review when the buyer has no completed order", async () => {
    mocks.getSession.mockResolvedValue({
      id: "buyer-1",
      name: "Buyer",
      role: Role.BUYER,
    });

    const response = await GET(request("product-1"));

    await expect(response.json()).resolves.toMatchObject({
      user: { role: Role.BUYER },
      canReview: false,
      existingReview: null,
    });
  });

  it.each([undefined, "", "   "])("rejects invalid productId %s", async (productId) => {
    const response = await GET(request(productId));

    expect(response.status).toBe(400);
    expect(response.headers.get("Cache-Control")).toBe("no-store, max-age=0");
    await expect(response.json()).resolves.toEqual({
      error: "A valid productId is required.",
    });
    expect(mocks.getSession).not.toHaveBeenCalled();
  });
});
