import { getProductReviews } from "@/lib/queries/products";

export async function ProductReviews({ productId }: { productId: string }) {
  const reviews = await getProductReviews(productId);
  return (
    <ul className="space-y-4">
      {reviews.length ? reviews.map((review) => (
        <li key={review.id} className="border-b pb-4 last:border-b-0">
          <div className="flex items-center justify-between gap-3">
            <p className="font-medium">{review.user.name}</p>
            <p className="text-sm" aria-label={`${review.rating} out of 5 stars`}>
              {"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}
            </p>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">{review.body}</p>
        </li>
      )) : (
        <li className="text-sm text-muted-foreground">No reviews yet. Be the first to share your experience.</li>
      )}
    </ul>
  );
}
