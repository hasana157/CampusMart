import Link from "next/link";
import { formatPrice } from "@/lib/money";
import { ProductImage } from "./product-image";

type ProductCardData = {
  id: string;
  title: string;
  priceCents: number;
  images: { url: string }[];
  category: { path: string };
  vendor?: { name: string };
};

export function ProductCard({
  product,
  vendorName,
  isAboveFold = false,
}: {
  product: ProductCardData;
  vendorName?: string;
  isAboveFold?: boolean;
}) {
  return (
    <Link
      href={`/products/${product.id}`}
      className="group min-w-0 space-y-3 rounded-[10px] outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="product-media relative aspect-square overflow-hidden rounded-[10px] border border-border bg-[#f7f7fb]">
        <ProductImage
          imageUrl={product.images[0]?.url}
          categoryPath={product.category.path}
          alt={product.title}
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 280px"
          isAboveFold={isAboveFold}
        />
      </div>
      <div className="space-y-1">
        <h2 className="line-clamp-2 font-medium leading-snug group-hover:underline">
          {product.title.replace(/\s*#\d+\s*$/, "")}
        </h2>
        {(product.vendor?.name ?? vendorName) && (
          <p className="text-sm text-muted-foreground">{product.vendor?.name ?? vendorName}</p>
        )}
        <p className="font-semibold">{formatPrice(product.priceCents)}</p>
      </div>
    </Link>
  );
}
