import { OrderStatus } from "@prisma/client";
import { z } from "zod";
import { prisma } from "../db";

const orderStatusFilterSchema = z
  .enum(["all", "RESERVED", "CONFIRMED", "COMPLETED", "CANCELLED"])
  .catch("all");

export type OrderStatusFilter = z.infer<typeof orderStatusFilterSchema>;

export function parseOrderStatusFilter(value: unknown): OrderStatusFilter {
  return orderStatusFilterSchema.parse(value);
}

export async function getBuyerOverview(userId: string) {
  const [activeReservations, completedOrders, wishlistItems, recentOrders] =
    await Promise.all([
      prisma.order.count({
        where: {
          buyerId: userId,
          status: { in: [OrderStatus.RESERVED, OrderStatus.CONFIRMED] },
        },
      }),
      prisma.order.count({
        where: { buyerId: userId, status: OrderStatus.COMPLETED },
      }),
      prisma.wishlistItem.count({ where: { userId } }),
      prisma.order.findMany({
        where: { buyerId: userId },
        select: {
          id: true,
          status: true,
          createdAt: true,
          totalCents: true,
          _count: { select: { items: true } },
        },
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        take: 3,
      }),
    ]);

  return { activeReservations, completedOrders, wishlistItems, recentOrders };
}

export async function getBuyerOrders(
  userId: string,
  {
    status,
    cursor,
    limit,
  }: { status: OrderStatusFilter; cursor?: string; limit: number },
) {
  const orders = await prisma.order.findMany({
    where: {
      buyerId: userId,
      ...(status === "all" ? {} : { status }),
    },
    select: {
      id: true,
      status: true,
      createdAt: true,
      totalCents: true,
      _count: { select: { items: true } },
      items: { take: 1, select: { product: { select: { title: true, category: { select: { path: true } }, images: { take: 1, orderBy: { position: "asc" }, select: { url: true } } } } } },
    },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: limit + 1,
    ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
  });

  const hasNextPage = orders.length > limit;
  const pageOrders = hasNextPage ? orders.slice(0, limit) : orders;

  return {
    orders: pageOrders,
    nextCursor: hasNextPage ? pageOrders[pageOrders.length - 1]?.id ?? null : null,
  };
}

export async function getBuyerOrderById(userId: string, orderId: string) {
  return prisma.order.findFirst({
    where: { id: orderId, buyerId: userId },
    select: {
      id: true,
      status: true,
      createdAt: true,
      totalCents: true,
      items: {
        select: {
          id: true,
          productId: true,
          quantity: true,
          unitPriceCents: true,
          product: {
            select: {
              id: true,
              title: true,
              category: { select: { path: true } },
              images: { take: 1, orderBy: { position: "asc" }, select: { url: true } },
              vendor: { select: { name: true } },
              reviews: {
                where: { userId },
                take: 1,
                select: { rating: true, body: true, createdAt: true },
              },
            },
          },
        },
      },
    },
  });
}
export async function getBuyerWishlist(userId: string) {
  return prisma.wishlistItem.findMany({
    where: { userId },
    select: {
      product: {
        select: {
          id: true,
          title: true,
          priceCents: true,
          stock: true,
          category: { select: { path: true } },
          images: { take: 1, orderBy: { position: "asc" }, select: { url: true } },
        },
      },
    },
    orderBy: [{ product: { title: "asc" } }],
  });
}

export async function getBuyerProductState(userId: string, productId: string) {
  const [wishlistItem, completedOrder, review] = await Promise.all([
    prisma.wishlistItem.findUnique({
      where: { userId_productId: { userId, productId } },
      select: { productId: true },
    }),
    prisma.order.findFirst({
      where: {
        buyerId: userId,
        status: OrderStatus.COMPLETED,
        items: { some: { productId } },
      },
      select: { id: true },
    }),
    prisma.review.findUnique({
      where: { productId_userId: { productId, userId } },
      select: { rating: true, body: true },
    }),
  ]);

  return {
    wishlisted: wishlistItem !== null,
    canReview: completedOrder !== null && review === null,
    existingReview: review
      ? { rating: review.rating, comment: review.body }
      : null,
  };
}
