import { OrderStatus } from "@prisma/client";
import { prisma } from "../db";

export type CancelReservationResult =
  | { ok: true; productIds: string[] }
  | { ok: false; error: "Reservation is not active or not owned by this buyer" };

export async function cancelReservationForBuyer(
  buyerId: string,
  orderId: string,
): Promise<CancelReservationResult> {
  return prisma.$transaction(async (transaction) => {
    const cancelled = await transaction.order.updateMany({
      where: {
        id: orderId,
        buyerId,
        status: OrderStatus.RESERVED,
      },
      data: { status: OrderStatus.CANCELLED },
    });

    if (cancelled.count === 0) {
      return { ok: false, error: "Reservation is not active or not owned by this buyer" };
    }

    const items = await transaction.orderItem.findMany({
      where: { orderId },
      select: { productId: true, quantity: true },
    });

    for (const item of items) {
      await transaction.product.update({
        where: { id: item.productId },
        data: { stock: { increment: item.quantity } },
        select: { id: true },
      });
    }

    return {
      ok: true,
      productIds: [...new Set(items.map((item) => item.productId))],
    };
  });
}
