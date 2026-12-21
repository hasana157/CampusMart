import { OrderStatus, Prisma, ProductStatus, VendorStatus } from "@prisma/client";
import { prisma } from "../db";

export type ReserveStockResult =
  | { ok: true; orderId: string }
  | {
      ok: false;
      error: "Not enough stock" | "Product unavailable" | "Invalid reservation";
    };

export async function reserveStock(
  userId: string,
  productId: string,
  qty: number,
): Promise<ReserveStockResult> {
  return prisma.$transaction((transaction) =>
    reserveStockInTransaction(transaction, userId, productId, qty),
  );
}

export async function reserveStockInTransaction(
  transaction: Prisma.TransactionClient,
  userId: string,
  productId: string,
  qty: number,
): Promise<ReserveStockResult> {
  if (!userId.trim() || !productId.trim() || !Number.isInteger(qty) || qty < 1 || qty > 10) {
    return { ok: false, error: "Invalid reservation" };
  }

  // Under PostgreSQL READ COMMITTED, UPDATE locks the row; after waiting, it rechecks the WHERE clause against the latest row version.
  const decrement = await transaction.product.updateMany({
    where: {
      id: productId,
      stock: { gte: qty },
      status: ProductStatus.PUBLISHED,
      vendor: { is: { status: VendorStatus.APPROVED } },
    },
    data: { stock: { decrement: qty } },
  });

  if (decrement.count === 0) {
    const availableProduct = await transaction.product.findFirst({
      where: {
        id: productId,
        status: ProductStatus.PUBLISHED,
        vendor: { is: { status: VendorStatus.APPROVED } },
      },
      select: { id: true },
    });
    return {
      ok: false,
      error: availableProduct ? "Not enough stock" : "Product unavailable",
    };
  }

  const product = await transaction.product.findUnique({
    where: { id: productId },
    select: { priceCents: true },
  });
  if (!product) throw new Error("Reserved product was not available to read.");

  const order = await transaction.order.create({
    data: {
      buyerId: userId,
      status: OrderStatus.RESERVED,
      totalCents: product.priceCents * qty,
      items: {
        create: {
          productId,
          quantity: qty,
          unitPriceCents: product.priceCents,
        },
      },
    },
    select: { id: true },
  });

  return { ok: true, orderId: order.id };
}
