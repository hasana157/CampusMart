import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatPriceCents } from "@/components/account/format-money";
import { ReserveForm } from "@/components/buyer/reserve-form";
import { WishlistButton } from "@/components/buyer/wishlist-button";
import { requireRole } from "@/lib/auth/session";
import { prisma } from "@/lib/db";

export const metadata: Metadata = {
  title: "Buyer action sandbox",
  robots: { index: false, follow: false },
};

export default async function BuyerActionSandboxPage() {
  // remove before final merge
  if (process.env.NODE_ENV === "production") notFound();

  const user = await requireRole("BUYER");
  const products = await prisma.product.findMany({
    where: { status: "PUBLISHED" },
    select: {
      id: true,
      title: true,
      priceCents: true,
      stock: true,
      wishlist: {
        where: { userId: user.id },
        select: { productId: true },
        take: 1,
      },
    },
    orderBy: { createdAt: "desc" },
    take: 10,
  });

  return (
    <section className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Buyer action sandbox</h1>
        <p className="text-muted-foreground">
          Development-only controls for reservation and wishlist actions.
        </p>
      </header>
      {products.length ? (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {products.map((product) => (
            <li key={product.id}>
              <Card className="h-full">
                <CardHeader>
                  <CardTitle>{product.title}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="font-semibold">{formatPriceCents(product.priceCents)}</p>
                  <p className="text-sm text-muted-foreground">
                    {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
                  </p>
                  <ReserveForm productId={product.id} stock={product.stock} />
                  <WishlistButton
                    productId={product.id}
                    initialWishlisted={product.wishlist.length > 0}
                  />
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-xl border border-dashed bg-background p-6">
          No published products are available for the sandbox.
        </p>
      )}
    </section>
  );
}
