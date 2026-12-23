import { ProductGridSkeleton } from "@/components/shop/product-grid-skeleton";
import { Skeleton } from "@/components/ui/skeleton";

export default function ShopLoading() {
  return (
    <main className="space-y-6" aria-label="Loading storefront">
      <Skeleton className="h-9 w-1/3" />
      <Skeleton className="h-5 w-2/3" />
      <ProductGridSkeleton />
    </main>
  );
}
