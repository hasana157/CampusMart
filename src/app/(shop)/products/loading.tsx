import { ProductGridSkeleton } from "@/components/shop/product-grid-skeleton";
import { Skeleton } from "@/components/ui/skeleton";

export default function ProductsLoading() {
  return (
    <main className="space-y-5" aria-label="Loading products">
      <Skeleton className="h-9 w-1/3" />
      <Skeleton className="h-8 w-full" />
      <ProductGridSkeleton />
    </main>
  );
}
