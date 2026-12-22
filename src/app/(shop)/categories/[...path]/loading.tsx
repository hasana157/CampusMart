import { Skeleton } from "@/components/ui/skeleton";

export default function CategoryLoading() {
  return <main aria-label="Loading category" className="page-shell space-y-6 py-8">
    <Skeleton className="h-4 w-40" />
    <Skeleton className="h-10 w-64" />
    <Skeleton className="h-12 w-full rounded-[10px]" />
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-5">{Array.from({ length: 8 }, (_, index) => <div key={index} className="space-y-3"><Skeleton className="aspect-square rounded-[10px]" /><Skeleton className="h-5 w-4/5" /><Skeleton className="h-4 w-2/5" /></div>)}</div>
  </main>;
}
