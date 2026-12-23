import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4 text-center">
      <p className="text-sm font-semibold uppercase tracking-wide text-primary">404</p>
      <h1 className="text-3xl font-bold">We couldn’t find that page</h1>
      <p className="max-w-md text-muted-foreground">
        The page may have moved, or the item is no longer available.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Button nativeButton={false} render={<Link href="/" />}>Go home</Button>
        <Link href="/products" className={buttonVariants({ variant: "outline" })}>
          Browse products
        </Link>
      </div>
    </main>
  );
}
