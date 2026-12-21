import { OrderStatus, Prisma } from "@prisma/client";
import { prisma } from "../db";

export type CreateReviewResult =
  | { ok: true; reviewId: string }
  | { ok: false; error: "You have already reviewed this product" };

export async function hasCompletedPurchase(
  userId: string,
  productId: string,
): Promise<boolean> {
  const purchasedItem = await prisma.orderItem.findFirst({
    where: {
      productId,
      order: {
        is: {
          buyerId: userId,
          status: OrderStatus.COMPLETED,
        },
      },
    },
    select: { id: true },
  });
  return purchasedItem !== null;
}

export async function createReview(
  userId: string,
  productId: string,
  rating: number,
  body: string,
): Promise<CreateReviewResult> {
  try {
    const review = await prisma.review.create({
      data: { userId, productId, rating, body },
      select: { id: true },
    });
    return { ok: true, reviewId: review.id };
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return { ok: false, error: "You have already reviewed this product" };
    }
    throw error;
  }
}
