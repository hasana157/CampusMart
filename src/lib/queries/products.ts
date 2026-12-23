import { Prisma, ProductStatus, VendorStatus, type Product } from "@prisma/client";
import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/db";
import { product as productTag, products } from "@/lib/cache-tags";
import {
  featuredProductIds,
  mockProducts,
  mockReviews,
  mockVendors,
} from "./mock-data";

export type ProductSort = "newest" | "price-asc" | "price-desc";

export type ProductQueryOptions = {
  q?: string;
  search?: string;
  categoryPath?: string;
  vendorSlug?: string;
  status?: ProductStatus;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  sort?: ProductSort;
  cursor?: string;
  limit?: number;
};

export type ProductPage = {
  items: Product[];
  nextCursor: string | null;
};

function finitePrice(value: number | undefined): number | undefined {
  return value !== undefined && Number.isFinite(value) && value >= 0
    ? Math.round(value * 100)
    : undefined;
}

export async function getProducts(options: ProductQueryOptions = {}): Promise<ProductPage> {
  const sort = options.sort ?? "newest";
  const limit =
    Number.isInteger(options.limit) && options.limit !== undefined
      ? Math.min(Math.max(options.limit, 1), 50)
      : 12;
  const minimum = finitePrice(options.minPrice);
  const maximum = finitePrice(options.maxPrice);
  const search = (options.search ?? options.q)?.trim();
  const where: Prisma.ProductWhereInput = {
    status: options.status ?? ProductStatus.PUBLISHED,
    ...(search
      ? {
          OR: [
            { title: { contains: search, mode: "insensitive" } },
            { description: { contains: search, mode: "insensitive" } },
          ],
        }
      : {}),
    ...(options.categoryPath
      ? { category: { path: options.categoryPath } }
      : {}),
    ...(minimum !== undefined || maximum !== undefined
      ? {
          priceCents: {
            ...(minimum !== undefined ? { gte: minimum } : {}),
            ...(maximum !== undefined ? { lte: maximum } : {}),
          },
        }
      : {}),
    ...(options.inStock ? { stock: { gt: 0 } } : {}),
    vendor: {
      status: VendorStatus.APPROVED,
      ...(options.vendorSlug ? { slug: options.vendorSlug } : {}),
    },
  };
  const orderBy =
    sort === "newest"
      ? [{ createdAt: "desc" as const }, { id: "desc" as const }]
      : sort === "price-desc"
        ? [{ priceCents: "desc" as const }, { id: "desc" as const }]
        : [{ priceCents: "asc" as const }, { id: "asc" as const }];

  return unstable_cache(async () => {
    const rows = await prisma.product.findMany({
      where,
      take: limit + 1,
      ...(options.cursor
        ? { cursor: { id: options.cursor }, skip: 1 }
        : {}),
      orderBy,
      include: {
        vendor: true,
        category: true,
        images: { orderBy: { position: "asc" } },
        _count: { select: { reviews: true } },
      },
    });
    const hasMore = rows.length > limit;
    const items = hasMore ? rows.slice(0, limit) : rows;
    return {
      items,
      nextCursor: hasMore ? items.at(-1)?.id ?? null : null,
    };
  }, [`catalogue-${JSON.stringify(options)}`], {
    revalidate: 60,
    tags: [products],
  })();
}

export async function getFeaturedProducts(): Promise<Product[]> {
  const featuredIds = new Set(featuredProductIds);
  return mockProducts.filter(
    (item) =>
      item.status === ProductStatus.PUBLISHED &&
      mockVendors.some(
        (vendor) =>
          vendor.id === item.vendorId && vendor.status === VendorStatus.APPROVED,
      ) &&
      featuredIds.has(item.id),
  );
}

export async function getProductById(id: string): Promise<Product | null> {
  return unstable_cache(
    () =>
      prisma.product.findFirst({
        where: {
          id,
          status: ProductStatus.PUBLISHED,
          vendor: { status: VendorStatus.APPROVED },
        },
        include: {
          vendor: true,
          category: true,
          images: { orderBy: { position: "asc" } },
          _count: { select: { reviews: true } },
          reviews: { select: { rating: true } },
        },
      }),
    [`product-${id}`],
    { revalidate: 300, tags: [products, productTag(id)] },
  )();
}

export async function getProductReviews(productId: string) {
  const readReviews = unstable_cache(
    async () => mockReviews.filter((review) => review.productId === productId),
    ["campusmart-product-reviews-v1", productId],
    { tags: [productTag(productId)], revalidate: 300 },
  );
  return (await readReviews()).map((review) => ({
    ...review,
    createdAt:
      review.createdAt instanceof Date
        ? review.createdAt
        : new Date(review.createdAt),
  }));
}
