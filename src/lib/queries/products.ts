import { ProductStatus, VendorStatus, type Product } from "@prisma/client";
import { unstable_cache } from "next/cache";
import { product as productTag, products } from "@/lib/cache-tags";
import {
  featuredProductIds,
  mockCategories,
  mockProducts,
  mockReviews,
  mockVendors,
} from "./mock-data";

export type ProductSort = "newest" | "price-asc" | "price-desc";

export type ProductQueryOptions = {
  q?: string;
  categoryPath?: string;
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

type Cursor = {
  sort: ProductSort;
  value: number;
  id: string;
};

function restoreDate(value: Date): Date {
  return value instanceof Date ? value : new Date(value);
}

function restoreProduct(item: Product): Product {
  return {
    ...item,
    createdAt: restoreDate(item.createdAt),
    updatedAt: restoreDate(item.updatedAt),
  };
}

const readProducts = unstable_cache(
  async () => mockProducts,
  ["campusmart-public-products-v1"],
  { tags: [products], revalidate: 300 },
);

function isPublicProduct(item: Product): boolean {
  return (
    item.status === ProductStatus.PUBLISHED &&
    mockVendors.some(
      (vendor) => vendor.id === item.vendorId && vendor.status === VendorStatus.APPROVED,
    )
  );
}

function sortValue(item: Product, sort: ProductSort): number {
  return sort === "newest" ? item.createdAt.getTime() : item.priceCents;
}

function compareProducts(a: Product, b: Product, sort: ProductSort): number {
  const difference =
    sort === "newest"
      ? b.createdAt.getTime() - a.createdAt.getTime()
      : a.priceCents - b.priceCents;

  const orderedDifference = sort === "price-desc" ? -difference : difference;
  return orderedDifference || a.id.localeCompare(b.id);
}

function encodeCursor(item: Product, sort: ProductSort): string {
  const cursor: Cursor = { sort, value: sortValue(item, sort), id: item.id };
  return Buffer.from(JSON.stringify(cursor)).toString("base64url");
}

function decodeCursor(value: string | undefined, sort: ProductSort): Cursor | null {
  if (!value) return null;

  try {
    const parsed: unknown = JSON.parse(Buffer.from(value, "base64url").toString("utf8"));
    if (
      typeof parsed === "object" &&
      parsed !== null &&
      "sort" in parsed &&
      "value" in parsed &&
      "id" in parsed &&
      parsed.sort === sort &&
      typeof parsed.value === "number" &&
      typeof parsed.id === "string"
    ) {
      return { sort, value: parsed.value, id: parsed.id };
    }
  } catch (error) {
    if (!(error instanceof SyntaxError) && !(error instanceof TypeError)) {
      throw error;
    }
  }

  return null;
}

function compareProductToCursor(item: Product, cursor: Cursor): number {
  const value = sortValue(item, cursor.sort);
  const difference =
    cursor.sort === "price-asc" ? value - cursor.value : cursor.value - value;
  return difference || item.id.localeCompare(cursor.id);
}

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
  const query = options.q?.trim().toLocaleLowerCase();
  const categoryPath = options.categoryPath?.replace(/^\/+|\/+$/g, "");

  const filtered = (await readProducts())
    .map(restoreProduct)
    .filter(isPublicProduct)
    .filter((item) => {
      if (query && !`${item.title} ${item.description}`.toLocaleLowerCase().includes(query)) {
        return false;
      }
      if (
        categoryPath &&
        !mockCategoriesPathMatches(item.categoryId, categoryPath)
      ) {
        return false;
      }
      if (minimum !== undefined && item.priceCents < minimum) return false;
      if (maximum !== undefined && item.priceCents > maximum) return false;
      return !options.inStock || item.stock > 0;
    })
    .sort((a, b) => compareProducts(a, b, sort));

  const cursor = decodeCursor(options.cursor, sort);
  const cursorIndex =
    cursor === null
      ? -1
      : filtered.findIndex((item) => compareProductToCursor(item, cursor) > 0);
  const start = cursor === null ? 0 : cursorIndex < 0 ? filtered.length : cursorIndex;
  const items = filtered.slice(start, start + limit);
  const hasMore = start + items.length < filtered.length;

  return {
    items,
    nextCursor: hasMore && items.length > 0 ? encodeCursor(items[items.length - 1], sort) : null,
  };
}

function mockCategoriesPathMatches(categoryId: string, requestedPath: string): boolean {
  const category = mockCategories.find((item) => item.id === categoryId);
  return category !== undefined && (
    category.path === requestedPath || category.path.startsWith(`${requestedPath}/`)
  );
}

export async function getFeaturedProducts(): Promise<Product[]> {
  const featuredIds = new Set(featuredProductIds);
  return (await readProducts())
    .map(restoreProduct)
    .filter((item) => isPublicProduct(item) && featuredIds.has(item.id));
}

export async function getProductById(id: string): Promise<Product | null> {
  const readProduct = unstable_cache(
    async () => {
      const item = mockProducts.find((candidate) => candidate.id === id);
      return item && isPublicProduct(item) ? item : null;
    },
    ["campusmart-public-product-v1", id],
    { tags: [products, productTag(id)], revalidate: 300 },
  );
  const item = await readProduct();
  return item ? restoreProduct(item) : null;
}

export async function getProductReviews(productId: string) {
  const readReviews = unstable_cache(
    async () => mockReviews.filter((review) => review.productId === productId),
    ["campusmart-product-reviews-v1", productId],
    { tags: [productTag(productId)], revalidate: 300 },
  );
  return (await readReviews()).map((review) => ({
    ...review,
    createdAt: restoreDate(review.createdAt),
  }));
}
