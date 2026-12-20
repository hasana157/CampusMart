import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Package } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ProductActions } from "@/components/shop/product-actions";
import { ProductReviews } from "@/components/shop/product-reviews";
import { RecentlyViewed } from "@/components/shop/recently-viewed";
import { ReviewForm } from "@/components/shop/review-form";
import { formatPrice } from "@/components/shop/format-price";
import { getCategoryById } from "@/lib/queries/categories";
import { getProductById, getProducts } from "@/lib/queries/products";
import { getVendorById } from "@/lib/queries/vendors";
import { serializeJsonLd } from "@/lib/seo";

export const revalidate = 60;

type Props = {
  params: Promise<{ id: string }>;
};

export async function generateStaticParams() {
  const { items } = await getProducts({ limit: 50 });
  return items.map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const item = await getProductById(id);
  if (!item) notFound();

  return {
    title: item.title,
    description: item.description,
    openGraph: {
      title: item.title,
      description: item.description,
      type: "website",
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const { id } = await params;
  const product = await getProductById(id);
  if (!product) notFound();

  const [vendor, category] = await Promise.all([
    getVendorById(product.vendorId),
    getCategoryById(product.categoryId),
  ]);
  if (!vendor || !category) notFound();

  const jsonLd = serializeJsonLd({
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.description,
    sku: product.id,
    category: category.name,
    offers: {
      "@type": "Offer",
      priceCurrency: "USD",
      price: (product.priceCents / 100).toFixed(2),
      availability:
        product.stock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      seller: {
        "@type": "Organization",
        name: vendor.name,
      },
    },
  });

  return (
    <main className="space-y-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <div className="grid gap-8 lg:grid-cols-[1fr_0.85fr]">
        <div className="flex min-h-72 items-center justify-center rounded-2xl bg-muted text-muted-foreground" aria-hidden="true">
          <Package className="size-20" strokeWidth={1.2} />
        </div>
        <section className="space-y-5">
          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary">{category.name}</Badge>
            <Badge variant={product.stock > 0 ? "default" : "outline"}>
              {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
            </Badge>
          </div>
          <div className="space-y-2">
            <h1 className="text-3xl font-bold tracking-tight">{product.title}</h1>
            <p className="text-2xl font-semibold">{formatPrice(product.priceCents)}</p>
            <p className="text-sm text-muted-foreground">
              Sold by{" "}
              <Link className="font-medium text-primary hover:underline" href={`/vendors/${vendor.slug}`}>
                {vendor.name}
              </Link>
            </p>
          </div>
          <p className="leading-7 text-muted-foreground">{product.description}</p>
          <ProductActions productId={product.id} title={product.title} stock={product.stock} />
        </section>
      </div>

      <section aria-labelledby="product-reviews-heading" className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle id="product-reviews-heading">Customer reviews</CardTitle>
          </CardHeader>
          <CardContent>
            <Suspense fallback={<div className="space-y-3"><Skeleton className="h-5 w-1/3" /><Skeleton className="h-12 w-full" /></div>}>
              <ProductReviews productId={product.id} />
            </Suspense>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Share your experience</CardTitle>
          </CardHeader>
          <CardContent>
            <ReviewForm productId={product.id} />
          </CardContent>
        </Card>
      </section>

      <RecentlyViewed
        current={{
          id: product.id,
          title: product.title,
          priceCents: product.priceCents,
        }}
      />
    </main>
  );
}
