import { Suspense } from "react";
import Link from "next/link";
import type { ProductSort } from "@/lib/queries/products";
import { getCategories } from "@/lib/queries/categories";
import { getProducts } from "@/lib/queries/products";
import { getVendors } from "@/lib/queries/vendors";
import { CatalogControls } from "@/components/shop/catalog-controls";
import { ProductCard } from "@/components/shop/product-card";
import { ProductGridSkeleton } from "@/components/shop/product-grid-skeleton";
import { buttonVariants } from "@/components/ui/button";

type SearchParams = Record<string, string | string[] | undefined>;

type ProductFilters = {
  q?: string;
  categoryPath?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  sort: ProductSort;
  cursor?: string;
};

function firstValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function parseFilters(params: SearchParams): ProductFilters {
  const sortValue = firstValue(params.sort);
  const sort: ProductSort =
    sortValue === "price-asc" || sortValue === "price-desc" ? sortValue : "newest";
  const parsePrice = (value: string | undefined) => {
    if (value === undefined || value.trim() === "") return undefined;
    const price = Number(value);
    return Number.isFinite(price) && price >= 0 ? price : undefined;
  };

  return {
    q: firstValue(params.q),
    categoryPath: firstValue(params.category),
    minPrice: parsePrice(firstValue(params.minPrice)),
    maxPrice: parsePrice(firstValue(params.maxPrice)),
    inStock: firstValue(params.inStock) === "true",
    sort,
    cursor: firstValue(params.cursor),
  };
}

function toQueryString(params: SearchParams, cursor: string): string {
  const query = new URLSearchParams(toSearchParams(params));
  query.delete("cursor");
  query.set("cursor", cursor);
  return query.toString();
}

function toSearchParams(params: SearchParams): string {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined) continue;
    if (Array.isArray(value)) value.forEach((item) => query.append(key, item));
    else query.set(key, value);
  }
  return query.toString();
}

async function ProductResults({
  filters,
  params,
}: {
  filters: ProductFilters;
  params: SearchParams;
}) {
  const [result, categories, vendors] = await Promise.all([
    getProducts({ ...filters, limit: 12 }),
    getCategories(),
    getVendors(),
  ]);
  const categoryById = new Map(categories.map((item) => [item.id, item.name]));
  const vendorById = new Map(vendors.map((item) => [item.id, item.name]));

  return (
    <section aria-labelledby="product-results-heading" className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h2 id="product-results-heading" className="text-lg font-semibold">Products</h2>
        <p className="text-sm text-muted-foreground">
          {result.items.length} {result.items.length === 1 ? "item" : "items"} on this page
        </p>
      </div>
      {result.items.length ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {result.items.map((item) => (
            <ProductCard
              key={item.id}
              product={item}
              categoryName={categoryById.get(item.categoryId)}
              vendorName={vendorById.get(item.vendorId)}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed p-8 text-center">
          <h3 className="font-semibold">No products match those filters</h3>
          <p className="mt-1 text-sm text-muted-foreground">Try a different search or clear a filter.</p>
        </div>
      )}
      {result.nextCursor && (
        <div className="flex justify-center pt-2">
          <Link
            href={`/products?${toQueryString(params, result.nextCursor)}`}
            className={buttonVariants({ variant: "outline" })}
          >
            Load more
          </Link>
        </div>
      )}
    </section>
  );
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const filters = parseFilters(params);
  const categories = await getCategories();
  const controlParams = toSearchParams(params);

  return (
    <main className="space-y-7">
      <header className="space-y-2">
        <p className="text-sm font-medium text-primary">Find your next campus essential</p>
        <h1 className="text-3xl font-bold tracking-tight">Shop products</h1>
        <p className="text-muted-foreground">Search trusted listings and refine by category, price, or availability.</p>
      </header>
      <Suspense fallback={<div aria-label="Loading search filters" className="h-28 animate-pulse rounded-xl bg-muted" />}>
        <CatalogControls key={controlParams} categories={categories} initialParams={controlParams} />
      </Suspense>
      <Suspense fallback={<ProductGridSkeleton />}>
        <ProductResults filters={filters} params={params} />
      </Suspense>
    </main>
  );
}
