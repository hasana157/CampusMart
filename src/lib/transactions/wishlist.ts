import { Prisma, ProductStatus } from "@prisma/client";
import { prisma } from "../db";

export type ToggleWishlistResult =
  | { ok: true; wishlisted: boolean }
  | { ok: false; error: "Product unavailable" };

export async function toggleWishlistForUser(
  userId: string,
  productId: string,
): Promise<ToggleWishlistResult> {
  const removed = await prisma.wishlistItem.deleteMany({
    where: { userId, productId },
  });
  if (removed.count > 0) return { ok: true, wishlisted: false };

  const publishedProduct = await prisma.product.findFirst({
    where: { id: productId, status: ProductStatus.PUBLISHED },
    select: { id: true },
  });
  if (!publishedProduct) return { ok: false, error: "Product unavailable" };

  try {
    await prisma.wishlistItem.create({
      data: { userId, productId },
      select: { productId: true },
    });
    return { ok: true, wishlisted: true };
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return { ok: true, wishlisted: true };
    }
    throw error;
  }
}
