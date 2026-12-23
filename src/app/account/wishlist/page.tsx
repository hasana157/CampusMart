import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { WishlistButton } from "@/components/buyer/wishlist-button";
import { ProductImage } from "@/components/shop/product-image";
import { formatPriceCents } from "@/components/account/format-money";
import { requireRole } from "@/lib/auth/session";
import { getBuyerWishlist } from "@/lib/queries/buyer";

export const metadata: Metadata = {
  title: "Wishlist",
  robots: { index: false, follow: false },
};

export default async function BuyerWishlistPage() {
  const user = await requireRole("BUYER");
  const wishlist = await getBuyerWishlist(user.id);

  return (
    <section className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Wishlist</h1>
        <p className="text-muted-foreground">Products you’ve saved for later.</p>
      </header>
      <p className="text-sm text-muted-foreground">Remove saved products here whenever you’re done with them.</p>
      {wishlist.length ? (
        <ul className="grid grid-cols-2 gap-4 lg:grid-cols-3">
          {wishlist.map(({ product }) => (
            <li key={product.id}>
              <Card className="h-full overflow-hidden rounded-[10px] border-border p-0">
                <Link href={`/products/${encodeURIComponent(product.id)}`} aria-label="View product photo" className="group block"><div className="product-media relative aspect-square bg-[#f7f7fb]"><ProductImage imageUrl={product.images[0]?.url} categoryPath={product.category.path} alt={product.title} sizes="(max-width: 640px) 50vw, 33vw" /></div></Link>
                <CardHeader>
                  <CardTitle>
                    <Link
                      href={`/products/${encodeURIComponent(product.id)}`}
                      className="text-foreground underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    >
                      {product.title.replace(/\s*#\d+\s*$/, "")}
                    </Link>
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex flex-wrap items-center justify-between gap-3">
                  <span className="font-semibold">{formatPriceCents(product.priceCents)}</span>
                  <Badge
                    variant="outline"
                    className={product.stock > 0
                      ? "border-green-700 text-green-900 dark:text-green-200"
                      : "border-destructive text-destructive"}
                  >
                    {product.stock > 0 ? `In stock (${product.stock})` : "Out of stock"}
                  </Badge>
                </CardContent>
                <CardContent className="pt-0">
                  <WishlistButton productId={product.id} initialWishlisted buttonLabel="Remove" />
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      ) : (
        <div className="rounded-[14px] bg-card p-5">
          <p className="font-medium">Your wishlist is empty.</p>
          <p className="mt-1 text-sm text-muted-foreground">Find products to save for your next visit.</p>
          <Link href="/products" className="mt-4 inline-block font-medium text-foreground underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
            Browse products
          </Link>
        </div>
      )}
    </section>
  );
}
