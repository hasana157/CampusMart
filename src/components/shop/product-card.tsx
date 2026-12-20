import Link from "next/link";
import { Package } from "lucide-react";
import type { Product } from "@prisma/client";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { formatPrice } from "./format-price";

type ProductCardProps = {
  product: Product;
  categoryName?: string;
  vendorName?: string;
};

export function ProductCard({ product, categoryName, vendorName }: ProductCardProps) {
  return (
    <Card className="h-full transition-shadow hover:shadow-md">
      <Link
        href={`/products/${product.id}`}
        aria-label={`View ${product.title} details`}
        className="group flex h-full flex-col rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <div className="flex aspect-[4/3] items-center justify-center bg-muted text-muted-foreground">
          <Package aria-hidden="true" className="size-12" strokeWidth={1.4} />
        </div>
        <CardContent className="flex flex-1 flex-col gap-2 pt-4">
          <div className="flex items-center justify-between gap-2">
            {categoryName ? (
              <span className="truncate text-xs font-medium text-muted-foreground">{categoryName}</span>
            ) : <span aria-hidden="true" />}
            <Badge variant={product.stock > 0 ? "secondary" : "outline"}>
              {product.stock > 0 ? "In stock" : "Out of stock"}
            </Badge>
          </div>
          <h2 className="line-clamp-2 text-base font-semibold group-hover:text-primary">{product.title}</h2>
          <p className="line-clamp-2 text-sm text-muted-foreground">{product.description}</p>
          <div className="mt-auto flex items-end justify-between gap-2 pt-3">
            <span className="font-semibold">{formatPrice(product.priceCents)}</span>
            {vendorName && <span className="truncate text-xs text-muted-foreground">{vendorName}</span>}
          </div>
        </CardContent>
      </Link>
    </Card>
  );
}
