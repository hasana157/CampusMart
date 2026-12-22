import { beforeEach, describe, expect, it, vi } from "vitest";
import { Role } from "@prisma/client";

const mocks = vi.hoisted(() => ({
  getSession: vi.fn(),
  reserveStock: vi.fn(),
  cancelReservationForBuyer: vi.fn(),
  toggleWishlistForUser: vi.fn(),
  hasCompletedPurchase: vi.fn(),
  createReview: vi.fn(),
}));

vi.mock("../../../src/lib/auth/session", () => ({
  getSession: mocks.getSession,
}));

vi.mock("../../../src/lib/transactions/reserve", () => ({
  reserveStock: mocks.reserveStock,
}));

vi.mock("../../../src/lib/transactions/cancel-reservation", () => ({
  cancelReservationForBuyer: mocks.cancelReservationForBuyer,
}));

vi.mock("../../../src/lib/transactions/wishlist", () => ({
  toggleWishlistForUser: mocks.toggleWishlistForUser,
}));

vi.mock("../../../src/lib/transactions/reviews", () => ({
  hasCompletedPurchase: mocks.hasCompletedPurchase,
  createReview: mocks.createReview,
}));

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
  revalidateTag: vi.fn(),
}));

import { cancelReservation, reserveProduct } from "../../../src/lib/actions/reservations";
import { postReview } from "../../../src/lib/actions/reviews";
import { toggleWishlist } from "../../../src/lib/actions/wishlist";

describe("buyer action authentication and role checks", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("requires a session to reserve", async () => {
    mocks.getSession.mockResolvedValue(null);

    await expect(reserveProduct("product-1", 1)).resolves.toEqual({
      ok: false,
      error: "Sign in to reserve",
    });
    expect(mocks.reserveStock).not.toHaveBeenCalled();
  });

  it("rejects non-buyers from reservation and cancellation", async () => {
    mocks.getSession.mockResolvedValue({ id: "vendor-1", name: "Vendor", role: Role.VENDOR });

    await expect(reserveProduct("product-1", 1)).resolves.toMatchObject({
      ok: false,
      error: "Only buyers can reserve products.",
    });
    await expect(cancelReservation("order-1")).resolves.toMatchObject({
      ok: false,
      error: "Only buyers can cancel reservations.",
    });
    expect(mocks.reserveStock).not.toHaveBeenCalled();
    expect(mocks.cancelReservationForBuyer).not.toHaveBeenCalled();
  });

  it("requires a session and buyer role to change a wishlist", async () => {
    mocks.getSession.mockResolvedValue(null);
    await expect(toggleWishlist("product-1")).resolves.toEqual({
      ok: false,
      error: "Sign in to save",
    });

    mocks.getSession.mockResolvedValue({ id: "admin-1", name: "Admin", role: Role.ADMIN });
    await expect(toggleWishlist("product-1")).resolves.toMatchObject({
      ok: false,
      error: "Only buyers can manage a wishlist.",
    });
    expect(mocks.toggleWishlistForUser).not.toHaveBeenCalled();
  });

  it("rejects non-buyers from posting reviews", async () => {
    mocks.getSession.mockResolvedValue({ id: "vendor-1", name: "Vendor", role: Role.VENDOR });

    await expect(postReview("product-1", new FormData())).resolves.toMatchObject({
      ok: false,
      error: "Only buyers can post reviews.",
    });
    expect(mocks.hasCompletedPurchase).not.toHaveBeenCalled();
    expect(mocks.createReview).not.toHaveBeenCalled();
  });
});
