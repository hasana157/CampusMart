"use client";

import { Heart } from "lucide-react";
import { useOptimistic, useState, useTransition } from "react";
import { toggleWishlist } from "@/lib/actions/wishlist";

export function WishlistButton({
  productId,
  initialWishlisted,
  buttonLabel,
}: {
  productId: string;
  initialWishlisted: boolean;
  buttonLabel?: string;
}) {
  const [wishlisted, setWishlisted] = useState(initialWishlisted);
  const [optimisticWishlisted, setOptimisticWishlisted] = useOptimistic(wishlisted);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function toggle() {
    setMessage(null);
    startTransition(async () => {
      setOptimisticWishlisted(!optimisticWishlisted);
      try {
        const result = await toggleWishlist(productId);
        if (result.ok) setWishlisted(result.wishlisted);
        else setMessage(result.error);
      } catch {
        setMessage("Unable to update your wishlist. Please try again.");
      }
    });
  }

  const label = optimisticWishlisted ? "Remove from wishlist" : "Add to wishlist";

  return (
    <div className="space-y-1">
      <button
        type="button"
        onClick={toggle}
        disabled={pending}
        aria-label={label}
        aria-pressed={optimisticWishlisted}
        aria-busy={pending}
        className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-wait disabled:opacity-60"
      >
        <Heart aria-hidden="true" className="size-4" fill={optimisticWishlisted ? "currentColor" : "none"} />
        <span>{buttonLabel ?? label}</span>
      </button>
      <p aria-live="polite" className="min-h-5 text-sm text-destructive">
        {message}
      </p>
    </div>
  );
}
