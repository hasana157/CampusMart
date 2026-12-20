"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function ProductsError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Product route failed", error);
  }, [error]);

  return (
    <main className="mx-auto max-w-xl space-y-4 py-16 text-center">
      <h1 className="text-2xl font-semibold">Products aren’t available right now</h1>
      <p className="text-muted-foreground">Refresh this section to try loading the catalogue again.</p>
      <Button type="button" onClick={() => reset()}>Retry</Button>
    </main>
  );
}
