import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { ProductCard } from "@/components/shop/product-card";
import { getCategories } from "@/lib/queries/categories";
import { getProducts } from "@/lib/queries/products";
import { getVendorBySlug, getVendors } from "@/lib/queries/vendors";

export const revalidate = 60;

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const vendors = await getVendors();
  return vendors.map((vendor) => ({ slug: vendor.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const vendor = await getVendorBySlug(slug);
  if (!vendor) notFound();

  return {
    title: vendor.name,
    description: vendor.description,
  };
}

export default async function VendorPage({ params }: Props) {
  const { slug } = await params;
  const vendor = await getVendorBySlug(slug);
  if (!vendor) notFound();

  const [products, categories] = await Promise.all([
    getProducts({ limit: 50 }),
    getCategories(),
  ]);
  const vendorProducts = products.items.filter((item) => item.vendorId === vendor.id);
  const categoryNames = new Map(categories.map((item) => [item.id, item.name]));

  return (
    <main className="space-y-8">
      <header className="space-y-3 rounded-2xl border bg-card p-6 sm:p-8">
        <Badge variant="secondary">Approved vendor</Badge>
        <h1 className="text-3xl font-bold tracking-tight">{vendor.name}</h1>
        <p className="max-w-2xl text-muted-foreground">{vendor.description}</p>
        <Link
          href="/vendors"
          className="inline-block rounded-sm text-sm font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-ring"
        >
          All vendors
        </Link>
      </header>
      <section aria-labelledby="vendor-products-heading" className="space-y-4">
        <h2 id="vendor-products-heading" className="text-xl font-semibold">Available listings</h2>
        {vendorProducts.length ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {vendorProducts.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                categoryName={categoryNames.get(item.categoryId)}
                vendorName={vendor.name}
              />
            ))}
          </div>
        ) : (
          <p className="rounded-xl border border-dashed p-8 text-center text-muted-foreground">
            This vendor has no published items yet.
          </p>
        )}
      </section>
    </main>
  );
}
