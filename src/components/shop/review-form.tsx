"use client";

import { useState, type FormEvent } from "react";
import { postReview } from "@/lib/actions/reviews";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function ReviewForm({ productId }: { productId: string }) {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submitReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    const form = event.currentTarget;
    try {
      const result = await postReview(productId, new FormData(form));
      if (result.ok) {
        form.reset();
        setMessage("Thanks for sharing your review.");
      } else if (result.error.toLowerCase().includes("not implemented")) {
        setMessage("Reviews are not available just yet. Please try again later.");
      } else {
        setMessage(result.error || "We couldn't post your review.");
      }
    } catch (error) {
      console.error("Review submission failed", error);
      setMessage("We couldn't post your review. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submitReview} className="space-y-3">
      <div>
        <label htmlFor="review-body" className="mb-1.5 block text-sm font-medium">
          Your review
        </label>
        <Input id="review-body" name="body" required maxLength={1000} placeholder="Share your experience" />
      </div>
      <Button type="submit" disabled={busy}>{busy ? "Submitting…" : "Post review"}</Button>
      {message && <p role="status" className="text-sm text-muted-foreground">{message}</p>}
    </form>
  );
}
