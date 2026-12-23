import { notFound } from "next/navigation";
import Link from "next/link";
import { ProductCard } from "@/components/shop/product-card";
import { getCategories, getCategoryByPath } from "@/lib/queries/categories";
import { getProducts } from "@/lib/queries/products";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 120;

export async function generateStaticParams() {
  const categories = await getCategories();
  return categories.slice(0, 20).map(({ path }) => ({ path: path.split("/") }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ path: string[] }>;
}) {
  const { path } = await params;
  const category = await getCategoryByPath(path.join("/"));
  return category
    ? pageMetadata(
        `${category.name} | CampusMart`,
        `Browse ${category.name} products on CampusMart.`,
        `/categories/${category.path}`,
      )
    : {};
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ path: string[] }>;
}) {
  const { path } = await params;
  const fullPath = path.join("/");
  const category = await getCategoryByPath(fullPath);
  if (!category) notFound();
  const result = await getProducts({ categoryPath: fullPath, limit: 24 });

  return (
    <main className="page-shell space-y-8 py-8">
      <header className="space-y-2">
        <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground"><Link href="/" className="hover:underline">Home</Link><span aria-hidden="true"> / </span><Link href="/products" className="hover:underline">Products</Link><span aria-hidden="true"> / </span><span aria-current="page">{category.name}</span></nav>
        <h1 className="font-heading text-4xl font-medium">{category.name}</h1>
      </header>
      <form action="/products" className="flex flex-wrap gap-2 rounded-[10px] bg-[#f7f7fb] p-3"><input type="hidden" name="category" value={fullPath} /><label htmlFor="category-search" className="sr-only">Search products</label><input id="category-search" name="search" placeholder="Search products" className="h-10 min-w-0 flex-1 rounded-lg border border-border bg-white px-3" /><button className="rounded-lg bg-primary px-4 text-sm font-medium text-white">Search</button></form>
      {category.children.length > 0 && (
        <nav aria-label={`${category.name} subcategories`} className="flex flex-wrap gap-3">
          {category.children.map((child) => (
            <Link
              className="rounded-[14px] bg-muted px-5 py-3 text-sm font-medium hover:bg-secondary"
              key={child.id}
              href={`/categories/${child.path}`}
            >
              {child.name}
            </Link>
          ))}
        </nav>
      )}
      {result.items.length ? (
        <div className="grid grid-cols-2 gap-x-3 gap-y-7 sm:gap-x-5 lg:grid-cols-4">
          {result.items.map((product, index) => (
            <ProductCard key={product.id} product={product} isAboveFold={index === 0} />
          ))}
        </div>
      ) : (
        <p className="rounded-[14px] bg-card p-5">No published products in this category yet.</p>
      )}
    </main>
  );
}
