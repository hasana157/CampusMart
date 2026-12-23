import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ProductCard } from "@/components/shop/product-card";
import { getCategoryById, getTopLevelCategories } from "@/lib/queries/categories";
import { getFeaturedProducts } from "@/lib/queries/products";
import { getVendorById, getVendors } from "@/lib/queries/vendors";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Campus marketplace",
  description: "Find useful student essentials from trusted campus vendors.",
};

export default async function HomePage() {
  const [featured, categories, vendors] = await Promise.all([
    getFeaturedProducts(),
    getTopLevelCategories(),
    getVendors(),
  ]);
  const featuredCards = await Promise.all(
    featured.map(async (product) => ({
      product,
      category: await getCategoryById(product.categoryId),
      vendor: await getVendorById(product.vendorId),
    })),
  );

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 space-y-14 px-4 py-8 sm:px-6 sm:py-12">
      <section className="grid gap-8 rounded-3xl bg-primary px-6 py-10 text-primary-foreground sm:px-10 sm:py-14 lg:grid-cols-[1.3fr_0.7fr] lg:items-center">
        <div className="space-y-5">
          <Badge variant="secondary">Your campus, a little closer</Badge>
          <h1 className="max-w-2xl text-4xl font-bold tracking-tight sm:text-5xl">
            Find your next great campus essential.
          </h1>
          <p className="max-w-xl text-base text-primary-foreground/85 sm:text-lg">
            Browse practical finds from approved student vendors, from course books to everyday tech.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button nativeButton={false} variant="secondary" render={<Link href="/products" />}>
              Explore products
            </Button>
            <Link
              href="/vendors"
              className={buttonVariants({ variant: "outline", className: "border-primary-foreground/40 bg-transparent text-primary-foreground hover:bg-primary-foreground/10" })}
            >
              Meet the vendors
            </Link>
          </div>
        </div>
        <Card className="border-0 bg-background text-foreground">
          <CardHeader>
            <CardTitle>Made for campus life</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <p>Discover thoughtfully priced items close to your classes and residence.</p>
            <p>Shop published listings from approved vendors in one welcoming marketplace.</p>
          </CardContent>
        </Card>
      </section>

      <section aria-labelledby="categories-heading" className="space-y-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-primary">Explore</p>
            <h2 id="categories-heading" className="mt-1 text-2xl font-bold">Shop by category</h2>
          </div>
          <Link href="/products" className="text-sm font-medium text-primary hover:underline">View all</Link>
        </div>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <li key={category.id}>
              <Link
                href={`/categories/${category.slug}`}
                className="block rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <Card className="h-full transition-colors hover:bg-muted/50">
                  <CardContent className="flex items-center justify-between gap-3 py-5">
                    <span className="font-semibold">{category.name}</span>
                    <span aria-hidden="true" className="text-primary">→</span>
                  </CardContent>
                </Card>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="featured-heading" className="space-y-5">
        <div>
          <p className="text-sm font-medium text-primary">Picked for you</p>
          <h2 id="featured-heading" className="mt-1 text-2xl font-bold">Featured finds</h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {featuredCards.map(({ product, category, vendor }) => (
            <ProductCard
              key={product.id}
              product={product}
              categoryName={category?.name}
              vendorName={vendor?.name}
            />
          ))}
        </div>
      </section>

      <section aria-labelledby="vendors-heading" className="space-y-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-primary">From your community</p>
            <h2 id="vendors-heading" className="mt-1 text-2xl font-bold">Meet our vendors</h2>
          </div>
          <Link href="/vendors" className="text-sm font-medium text-primary hover:underline">All vendors</Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {vendors.map((vendor) => (
            <Card key={vendor.id}>
              <CardHeader>
                <CardTitle>{vendor.name}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-muted-foreground">{vendor.description}</p>
                <Link
                  href={`/vendors/${vendor.slug}`}
                  className="inline-block rounded-sm text-sm font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-ring"
                >
                  Browse {vendor.name}&apos;s items
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </main>
  );
}
