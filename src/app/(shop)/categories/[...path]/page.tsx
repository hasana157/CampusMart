import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/shop/product-card";
import { getCategories, getCategoryByPath, getTopLevelCategories } from "@/lib/queries/categories";
import { getProducts } from "@/lib/queries/products";
import { getVendors } from "@/lib/queries/vendors";

export const revalidate = 60;

type Props = {
  params: Promise<{ path: string[] }>;
};

export async function generateStaticParams() {
  const categories = await getTopLevelCategories();
  return categories.map((category) => ({ path: [category.slug] }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { path } = await params;
  const category = await getCategoryByPath(path.join("/"));
  if (!category) notFound();

  return {
    title: `${category.name} products`,
    description: `Browse ${category.name.toLowerCase()} listings from approved CampusMart vendors.`,
  };
}

export default async function CategoryPage({ params }: Props) {
  const { path } = await params;
  const category = await getCategoryByPath(path.join("/"));
  if (!category) notFound();

  const [result, categories, vendors] = await Promise.all([
    getProducts({ categoryPath: category.path, limit: 50 }),
    getCategories(),
    getVendors(),
  ]);
  const children = categories.filter((item) => item.parentId === category.id);
  const categoryNames = new Map(categories.map((item) => [item.id, item.name]));
  const vendorNames = new Map(vendors.map((item) => [item.id, item.name]));

  return (
    <main className="space-y-7">
      <header className="space-y-3">
        <p className="text-sm font-medium text-primary">Browse categories</p>
        <h1 className="text-3xl font-bold tracking-tight">{category.name}</h1>
        <p className="max-w-2xl text-muted-foreground">
          Find trusted listings in {category.name.toLowerCase()} from approved campus vendors.
        </p>
        {children.length > 0 && (
          <nav aria-label={`${category.name} subcategories`} className="flex flex-wrap gap-2 pt-2">
            {children.map((child) => (
              <Link
                key={child.id}
                href={`/categories/${child.path}`}
                className="rounded-full border px-3 py-1.5 text-sm hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
              >
                {child.name}
              </Link>
            ))}
          </nav>
        )}
      </header>
      {result.items.length ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {result.items.map((item) => (
            <ProductCard
              key={item.id}
              product={item}
              categoryName={categoryNames.get(item.categoryId)}
              vendorName={vendorNames.get(item.vendorId)}
            />
          ))}
        </div>
      ) : (
        <p className="rounded-xl border border-dashed p-8 text-center text-muted-foreground">
          There are no published listings in this category yet.
        </p>
      )}
    </main>
  );
}
