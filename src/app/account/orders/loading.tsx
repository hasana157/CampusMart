import { Skeleton } from "@/components/ui/skeleton";

export default function OrdersLoading() {
  return (
    <div aria-label="Loading orders" className="space-y-6">
      <div className="space-y-3">
        <Skeleton className="h-9 w-48" />
        <Skeleton className="h-5 w-72 max-w-full" />
      </div>
      <Skeleton className="h-16 w-72 max-w-full rounded-lg" />
      <Skeleton className="h-80 rounded-xl" />
    </div>
  );
}
