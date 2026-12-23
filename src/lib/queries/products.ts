import { ProductStatus, Prisma } from "@prisma/client";
import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/db";
import { product, products } from "@/lib/cache-tags";

export type ProductFilters = {
  cursor?: string;
  limit?: number;
  search?: string;
  categoryPath?: string;
  vendorSlug?: string;
  status?: ProductStatus;
};

export async function getProducts(filters: ProductFilters = {}) {
  return unstable_cache(async () => {
  const limit = Math.min(50, Math.max(1, filters.limit ?? 12));
  const where: Prisma.ProductWhereInput = {
    status: filters.status ?? ProductStatus.PUBLISHED,
    ...(filters.search?.trim() ? { OR: [
      { title: { contains: filters.search.trim(), mode: "insensitive" } },
      { description: { contains: filters.search.trim(), mode: "insensitive" } },
    ] } : {}),
    ...(filters.categoryPath ? { category: { path: filters.categoryPath } } : {}),
    vendor: { status: "APPROVED", ...(filters.vendorSlug ? { slug: filters.vendorSlug } : {}) },
  };
  const rows = await prisma.product.findMany({
    where, take: limit + 1, ...(filters.cursor ? { cursor: { id: filters.cursor }, skip: 1 } : {}),
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    include: { vendor: true, category: true, images: { orderBy: { position: "asc" } }, _count: { select: { reviews: true } } },
  });
  const hasMore = rows.length > limit;
  const items = hasMore ? rows.slice(0, limit) : rows;
  return { items, nextCursor: hasMore ? items.at(-1)?.id ?? null : null };
  }, [`catalogue-${JSON.stringify(filters)}`], { revalidate: 60, tags: [products] })();
}

export async function getProductById(id: string) {
  return unstable_cache(() => prisma.product.findFirst({
    where: { id, status: ProductStatus.PUBLISHED, vendor: { status: "APPROVED" } },
    include: { vendor: true, category: true, images: { orderBy: { position: "asc" } }, _count: { select: { reviews: true } },
      reviews: { select: { rating: true, body: true }, orderBy: { createdAt: "desc" } } },
  }), [`product-${id}`], { revalidate: 300, tags: [products, product(id)] })();
}
