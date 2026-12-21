"use client";

import { useActionState, useState } from "react";
import { postReview } from "@/lib/actions/reviews";

type ReviewFormState = {
  success: boolean;
  error?: string;
  fieldErrors?: Record<string, string>;
};

const initialState: ReviewFormState = { success: false };

export function ReviewForm({
  productId,
  onSuccess,
}: {
  productId: string;
  onSuccess?: () => void;
}) {
  const [rating, setRating] = useState("");
  const [state, formAction, pending] = useActionState(
    async (_previousState: ReviewFormState, formData: FormData): Promise<ReviewFormState> => {
      const result = await postReview(productId, formData);
      if (result.ok) {
        onSuccess?.();
        return { success: true };
      }
      return { success: false, error: result.error, fieldErrors: result.fieldErrors };
    },
    initialState,
  );

  if (state.success) {
    return <p role="status" className="text-sm font-medium text-green-800 dark:text-green-200">Review submitted.</p>;
  }

  const ratingError = state.fieldErrors?.rating;
  const commentError = state.fieldErrors?.comment;

  return (
    <form action={formAction} className="space-y-3 rounded-lg border bg-background p-4">
      <fieldset className="space-y-2" aria-describedby={ratingError ? `rating-error-${productId}` : undefined}>
        <legend className="text-sm font-medium">Your rating</legend>
        <div className="flex flex-wrap gap-3">
          {[1, 2, 3, 4, 5].map((value) => (
            <label key={value} className="inline-flex items-center gap-1.5 rounded px-1 py-1 text-sm outline-none focus-within:ring-2 focus-within:ring-ring">
              <input
                type="radio"
                name="rating"
                value={value}
                checked={rating === String(value)}
                onChange={() => setRating(String(value))}
                required
                aria-describedby={ratingError ? `rating-error-${productId}` : undefined}
              />
              <span>{value} {value === 1 ? "star" : "stars"}</span>
            </label>
          ))}
        </div>
      </fieldset>
      {ratingError && <p id={`rating-error-${productId}`} className="text-sm text-destructive">{ratingError}</p>}

      <div className="space-y-2">
        <label htmlFor={`review-comment-${productId}`} className="text-sm font-medium">Comment (optional)</label>
        <textarea
          id={`review-comment-${productId}`}
          name="comment"
          maxLength={1000}
          rows={4}
          aria-invalid={Boolean(commentError)}
          aria-describedby={commentError ? `comment-error-${productId}` : undefined}
          className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        {commentError && <p id={`comment-error-${productId}`} className="text-sm text-destructive">{commentError}</p>}
      </div>

      <div aria-live="polite" aria-atomic="true">
        {state.error && <p role="alert" className="text-sm text-destructive">{state.error}</p>}
      </div>
      <button
        type="submit"
        disabled={pending || !rating}
        className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground outline-none hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Submitting…" : "Submit review"}
      </button>
    </form>
  );
}
