"use client";

import { useCallback, useEffect, useState } from "react";
import { ReserveForm } from "@/components/buyer/reserve-form";
import { ReviewForm } from "@/components/buyer/review-form";
import { WishlistButton } from "@/components/buyer/wishlist-button";

type ProductBuyerState = {
  user: { role: "BUYER" | "VENDOR" | "ADMIN" } | null;
  wishlisted: boolean;
  canReview: boolean;
  existingReview: { rating: number; comment: string } | null;
};

const signedOutState: ProductBuyerState = {
  user: null,
  wishlisted: false,
  canReview: false,
  existingReview: null,
};

async function requestProductState(
  productId: string,
  signal: AbortSignal,
): Promise<ProductBuyerState> {
  try {
    const response = await fetch(
      `/api/buyer/product-state?productId=${encodeURIComponent(productId)}`,
      { cache: "no-store", signal },
    );
    if (!response.ok) return signedOutState;

    const responseBody: unknown = await response.json();
    return isProductBuyerState(responseBody) ? responseBody : signedOutState;
  } catch {
    return signedOutState;
  }
}

function isProductBuyerState(value: unknown): value is ProductBuyerState {
  if (
    typeof value !== "object" ||
    value === null ||
    !("user" in value) ||
    !("wishlisted" in value) ||
    !("canReview" in value) ||
    !("existingReview" in value)
  ) {
    return false;
  }
  const user = value.user;
  const role =
    typeof user === "object" && user !== null && "role" in user
      ? user.role
      : user === null
        ? null
        : undefined;
  const validUser =
    user === null ||
    (typeof user === "object" &&
      user !== null &&
      "role" in user &&
      (user.role === "BUYER" || user.role === "VENDOR" || user.role === "ADMIN"));
  const review = value.existingReview;
  const validReview =
    review === null ||
    (typeof review === "object" &&
      review !== null &&
      "rating" in review &&
      typeof review.rating === "number" &&
      Number.isInteger(review.rating) &&
      review.rating >= 1 &&
      review.rating <= 5 &&
      "comment" in review &&
      typeof review.comment === "string");

  if (
    !validUser ||
    typeof value.wishlisted !== "boolean" ||
    typeof value.canReview !== "boolean" ||
    !validReview
  ) {
    return false;
  }

  if (role !== "BUYER") {
    return !value.wishlisted && !value.canReview && review === null;
  }
  return !(value.canReview && review !== null);
}

export function ProductBuyerPanel({
  productId,
  stock,
}: {
  productId: string;
  stock: number;
}) {
  const [state, setState] = useState<ProductBuyerState | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadState() {
      const nextState = await requestProductState(productId, controller.signal);
      if (!controller.signal.aborted) setState(nextState);
    }

    void loadState();
    return () => controller.abort();
  }, [productId]);

  const refreshProductState = useCallback(() => {
    const controller = new AbortController();
    void requestProductState(productId, controller.signal).then((nextState) => {
      if (!controller.signal.aborted) setState(nextState);
    });
  }, [productId]);

  if (!state) {
    return (
      <div
        role="status"
        aria-label="Loading product options"
        aria-busy="true"
        className="space-y-3"
      >
        <div aria-hidden="true" className="h-10 w-32 animate-pulse rounded-lg bg-muted" />
        <div aria-hidden="true" className="h-10 w-40 animate-pulse rounded-lg bg-muted" />
      </div>
    );
  }

  return (
    <section aria-label="Product actions" className="space-y-4">
      <ReserveForm productId={productId} stock={stock} />
      <WishlistButton productId={productId} initialWishlisted={state.wishlisted} />
      {state.existingReview ? (
        <div className="space-y-1">
          <p className="text-sm font-medium">
            Your rating: {state.existingReview.rating} out of 5
          </p>
          {state.existingReview.comment ? (
            <p className="whitespace-pre-wrap text-sm text-muted-foreground">
              {state.existingReview.comment}
            </p>
          ) : (
            <p className="text-sm text-muted-foreground">No written comment.</p>
          )}
        </div>
      ) : state.canReview ? (
        <ReviewForm productId={productId} onSuccess={refreshProductState} />
      ) : null}
    </section>
  );
}
