import type { Metadata } from "next";
import Link from "next/link";
import { ProductCard } from "@/components/shop/product-card";
import { getCategories } from "@/lib/queries/categories";
import { getProducts } from "@/lib/queries/products";
import { getVendors } from "@/lib/queries/vendors";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 60;
export const metadata: Metadata = pageMetadata(
  "Products | CampusMart",
  "Browse campus products from approved vendors.",
  "/products",
);

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const value = (key: string) => Array.isArray(params[key]) ? params[key]?.[0] : params[key];
  const search = value("search")?.slice(0, 100);
  const categoryPath = value("category");
  const vendorSlug = value("vendor");
  const cursor = value("cursor");
  const [result, categories, vendors] = await Promise.all([
    getProducts({ search, categoryPath, vendorSlug, cursor, limit: 12 }),
    getCategories(),
    getVendors(),
  ]);

  return (
    <main className="page-shell space-y-8 py-8">
      <header className="space-y-2">
        <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground"><Link href="/" className="hover:underline">Home</Link><span aria-hidden="true"> / </span><span aria-current="page">Products</span></nav>
        <h1 className="font-heading text-4xl font-medium">Campus marketplace</h1>
        <p className="text-muted-foreground">Search products from approved campus vendors.</p>
      </header>
      <form className="grid gap-3 rounded-[10px] border border-border bg-[#f7f7fb] p-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto]" action="/products">
        <input
          className="h-11 min-w-0 rounded-lg border border-input bg-card px-3 py-2"
          name="search"
          defaultValue={search}
          placeholder="Search products"
        />
        <select
          className="h-11 min-w-0 rounded-lg border border-input bg-card px-3 py-2"
          name="category"
          defaultValue={categoryPath ?? ""}
        >
          <option value="">All categories</option>
          {categories.map((category) => (
            <option key={category.id} value={category.path}>{category.name}</option>
          ))}
        </select>
        <select
          className="h-11 min-w-0 rounded-lg border border-input bg-card px-3 py-2"
          name="vendor"
          defaultValue={vendorSlug ?? ""}
        >
          <option value="">All vendors</option>
          {vendors.map((vendor) => (
            <option key={vendor.id} value={vendor.slug}>{vendor.name}</option>
          ))}
        </select>
        <button className="h-11 rounded-lg bg-primary px-5 font-medium text-primary-foreground hover:bg-primary/90">
          Search
        </button>
      </form>

      {result.items.length ? (
        <div className="grid grid-cols-2 gap-x-3 gap-y-7 sm:gap-x-5 lg:grid-cols-4">
          {result.items.map((product, index) => (
            <ProductCard key={product.id} product={product} isAboveFold={index === 0} />
          ))}
        </div>
      ) : (
        <p className="rounded-[14px] bg-card p-5 text-center">
          No products found. Try another search or category.
        </p>
      )}
      {result.nextCursor && (
        <Link
          className="inline-flex min-h-11 items-center rounded-lg border border-border bg-card px-4 py-2 font-medium hover:bg-muted"
          href={`/products?${new URLSearchParams({
            ...(search ? { search } : {}),
            ...(categoryPath ? { category: categoryPath } : {}),
            ...(vendorSlug ? { vendor: vendorSlug } : {}),
            cursor: result.nextCursor,
          })}`}
        >
          Next products
        </Link>
      )}
    </main>
  );
}
