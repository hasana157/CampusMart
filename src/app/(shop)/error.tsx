"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function ShopError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Storefront route failed", error);
  }, [error]);

  return (
    <main className="mx-auto max-w-xl space-y-4 py-16 text-center">
      <h1 className="text-2xl font-semibold">We couldn’t load this page</h1>
      <p className="text-muted-foreground">Please try again. Your browsing filters will stay in the URL.</p>
      <Button type="button" onClick={() => reset()}>Try again</Button>
    </main>
  );
}
