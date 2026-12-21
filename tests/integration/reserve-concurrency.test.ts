// @vitest-environment node

import { randomUUID } from "node:crypto";
import { OrderStatus, ProductStatus, Role, VendorStatus } from "@prisma/client";
import { afterAll, afterEach, describe, expect, it } from "vitest";
import { prisma } from "../../src/lib/db";
import { cancelReservationForBuyer } from "../../src/lib/transactions/cancel-reservation";
import { reserveStock, reserveStockInTransaction } from "../../src/lib/transactions/reserve";

type Scenario = {
  buyerIds: string[];
  productId?: string;
  vendorId?: string;
  categoryId?: string;
};

let scenario: Scenario = { buyerIds: [] };
const concurrencySuite = describe.skipIf(!process.env.DATABASE_URL);

afterAll(async () => {
  await prisma.$disconnect();
});

async function createScenario(stock: number, buyerCount: number): Promise<Scenario> {
  const suffix = randomUUID();
  scenario = { buyerIds: [] };

  for (let index = 0; index < buyerCount; index += 1) {
    const buyer = await prisma.user.create({
      data: {
        email: `reserve-${suffix}-${index}@example.test`,
        name: `Reservation Test Buyer ${index + 1}`,
        passwordHash: "test-only",
        role: Role.BUYER,
      },
      select: { id: true },
    });
    scenario.buyerIds.push(buyer.id);
  }

  const category = await prisma.category.create({
    data: {
      slug: `reservation-${suffix}`,
      name: "Reservation test category",
      path: `reservation-test-${suffix}`,
    },
    select: { id: true },
  });
  scenario.categoryId = category.id;

  const vendor = await prisma.vendor.create({
    data: {
      ownerId: scenario.buyerIds[0],
      slug: `reservation-${suffix}`,
      name: "Reservation Test Vendor",
      description: "Used only by the reservation integration tests.",
      status: VendorStatus.APPROVED,
    },
    select: { id: true },
  });
  scenario.vendorId = vendor.id;

  const product = await prisma.product.create({
    data: {
      vendorId: vendor.id,
      categoryId: category.id,
      title: "Concurrent reservation test product",
      description: "Used only by the reservation integration tests.",
      priceCents: 1250,
      stock,
      status: ProductStatus.PUBLISHED,
    },
    select: { id: true },
  });
  scenario.productId = product.id;

  return scenario;
}

async function getStock(productId: string): Promise<number> {
  const product = await prisma.product.findUniqueOrThrow({
    where: { id: productId },
    select: { stock: true },
  });
  return product.stock;
}

afterEach(async () => {
  if (scenario.buyerIds.length > 0) {
    const orders = await prisma.order.findMany({
      where: { buyerId: { in: scenario.buyerIds } },
      select: { id: true },
    });
    if (orders.length > 0) {
      await prisma.orderItem.deleteMany({
        where: { orderId: { in: orders.map((order) => order.id) } },
      });
      await prisma.order.deleteMany({
        where: { id: { in: orders.map((order) => order.id) } },
      });
    }
  }
  if (scenario.productId) {
    await prisma.wishlistItem.deleteMany({ where: { productId: scenario.productId } });
    await prisma.product.delete({ where: { id: scenario.productId } });
  }
  if (scenario.vendorId) await prisma.vendor.delete({ where: { id: scenario.vendorId } });
  if (scenario.categoryId) await prisma.category.delete({ where: { id: scenario.categoryId } });
  if (scenario.buyerIds.length > 0) {
    await prisma.user.deleteMany({ where: { id: { in: scenario.buyerIds } } });
  }
  scenario = { buyerIds: [] };
});

concurrencySuite("reservation transaction concurrency", () => {
  it("allows exactly five of twenty simultaneous one-unit reservations", async () => {
    const current = await createScenario(5, 20);
    const productId = current.productId!;

    const results = await Promise.all(
      current.buyerIds.map((buyerId) => reserveStock(buyerId, productId, 1)),
    );

    expect(results.filter((result) => result.ok)).toHaveLength(5);
    expect(results.filter((result) => !result.ok)).toHaveLength(15);
    expect(results.every((result) => result.ok || result.error === "Not enough stock")).toBe(true);
    expect(await getStock(productId)).toBe(0);
    expect(
      await prisma.order.count({
        where: { buyerId: { in: current.buyerIds }, status: OrderStatus.RESERVED },
      }),
    ).toBe(5);
  });

  it("allows only one of two simultaneous two-unit reservations against stock three", async () => {
    const current = await createScenario(3, 2);
    const results = await Promise.all(
      current.buyerIds.map((buyerId) => reserveStock(buyerId, current.productId!, 2)),
    );

    expect(results.filter((result) => result.ok)).toHaveLength(1);
    expect(results.filter((result) => !result.ok)).toHaveLength(1);
    expect(await getStock(current.productId!)).toBe(1);
    expect(
      await prisma.order.count({
        where: { buyerId: { in: current.buyerIds }, status: OrderStatus.RESERVED },
      }),
    ).toBe(1);
  });

  it("restores reserved stock only once when two cancellations race", async () => {
    const current = await createScenario(2, 1);
    const reservation = await reserveStock(current.buyerIds[0], current.productId!, 1);
    expect(reservation.ok).toBe(true);
    if (!reservation.ok) return;

    const results = await Promise.all([
      cancelReservationForBuyer(current.buyerIds[0], reservation.orderId),
      cancelReservationForBuyer(current.buyerIds[0], reservation.orderId),
    ]);

    expect(results.filter((result) => result.ok)).toHaveLength(1);
    expect(results.filter((result) => !result.ok)).toHaveLength(1);
    expect(await getStock(current.productId!)).toBe(2);
    await expect(
      prisma.order.findUniqueOrThrow({
        where: { id: reservation.orderId },
        select: { status: true },
      }),
    ).resolves.toEqual({ status: OrderStatus.CANCELLED });
  });

  it("rolls the decrement and order back when the transaction fails afterward", async () => {
    const current = await createScenario(2, 1);

    await expect(
      prisma.$transaction(async (transaction) => {
        const reservation = await reserveStockInTransaction(
          transaction,
          current.buyerIds[0],
          current.productId!,
          1,
        );
        expect(reservation.ok).toBe(true);
        throw new Error("simulated failure after stock decrement");
      }),
    ).rejects.toThrow("simulated failure after stock decrement");

    expect(await getStock(current.productId!)).toBe(2);
    expect(
      await prisma.order.count({ where: { buyerId: current.buyerIds[0] } }),
    ).toBe(0);
  });
});
