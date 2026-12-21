# Buyer component handoff

## Components and behavior

| Component (import) | Props | Signed out | BUYER | Other role |
|---|---|---|---|---|
| `@/components/buyer/reserve-form` | `{ productId: string; stock: number }` | Controls still render; submitting shows “Sign in to reserve”. | Quantity is capped at `min(stock, 10)`. Success announces “Reservation placed” with an order link; failures appear as an alert. | Controls still render; submit shows “Only buyers can reserve products.” |
| `@/components/buyer/wishlist-button` | `{ productId: string; initialWishlisted: boolean }` | Button still renders; toggle shows “Sign in to save”. | Shows Add/Remove from the supplied initial state, toggles optimistically, and rolls back on failure; errors are announced. | Button still renders; toggle shows “Only buyers can manage a wishlist.” |
| `@/components/buyer/review-form` | `{ productId: string }` | Form renders; submit shows “Sign in to review products.” | Form submits a 1–5 rating and optional comment. The action requires a completed order containing this product and rejects duplicates; validation/eligibility failures are announced, and success says “Review submitted.” | Form renders; submit shows “Only buyers can post reviews.” |
| `@/components/buyer/cancel-reservation-button` | `{ orderId: string }` | Inline confirmation is available; confirm shows “Sign in to cancel a reservation.” | Owner of an active reservation can confirm and sees “Reservation cancelled.” Non-owned/inactive orders fail without restoring stock. | Confirm shows “Only buyers can cancel reservations.” |
| `@/components/auth/account-menu` | `{ signOutAction: () => Promise<void> }` | Shows Sign in and Join CampusMart. | Shows the name, Buyer account link, and Sign out. | Shows the name, role home (Vendor dashboard or Admin dashboard), and Sign out. |

These controls do not hide themselves by role. Their server actions enforce access and return readable errors; the controls display those results.

## Product page example

```tsx
import { ReserveForm } from "@/components/buyer/reserve-form";
import { ReviewForm } from "@/components/buyer/review-form";
import { WishlistButton } from "@/components/buyer/wishlist-button";

<ReserveForm productId={product.id} stock={product.stock} />
<WishlistButton productId={product.id} initialWishlisted={initialWishlisted} />
{mayReview && <ReviewForm productId={product.id} />}
```

`product.id` and `product.stock` come from the public product record. `initialWishlisted` and `mayReview` are per-user values; they are not currently supplied by these components or by a static product query. See the static/ISR notes below before wiring them in.

## Static/ISR compatibility

- **ReserveForm:** It has no session prop and does not read cookies. The session is checked only when `reserveProduct` runs after submission. It can render on a static/ISR product page as-is. The buyer’s order link is returned by the action.
- **WishlistButton:** It also does not read cookies or fetch session state. Its `initialWishlisted` prop must match the current user, but computing that with `getSession()`/a database query in the product page would make that route request-bound. A static response cannot reliably provide this boolean: hard-coding `false` can show “Add” for an already-saved item, and toggling would remove it. Smallest correct fix: fetch the user’s wishlist state client-side from a no-store personalization endpoint and initialize the button after that response (with a loading state); keep the product route public/static.
- **ReviewForm:** It only receives `productId`; it does not know the user or review eligibility. `postReview` checks the session and completed-order eligibility on submit. Rendering it unconditionally stays static, but guests, other roles, and ineligible buyers see the form and only learn they cannot submit after trying. Computing `mayReview` or an existing review in the static page would either be stale/shared or make the route dynamic. For correct personalized visibility while keeping ISR, fetch eligibility (and any existing review needed by the page) client-side from a no-store personalization endpoint, then conditionally render the form.
- **CancelReservationButton:** It receives only an order ID and checks session, role, ownership, and active status in the action. It does not force a page dynamic by itself. It belongs on the buyer’s account order views, not a public product page; account pages already use the signed-in buyer’s order data to decide when to show it.
- **AccountMenu:** This is the public client menu. It fetches `/api/session` in the browser with `cache: "no-store"`; failed/invalid responses are treated as signed out. The API route is dynamic, but the client fetch does not make the page render request-bound. It can remain in the shared header of static/ISR pages; it does not import `getSession()` or `cookies()`.

## Revalidation and test handoff

Tag the product data with `product(productId)` (`product:<id>`) from `@/lib/cache-tags`; tag product-list data with `products`. Reservation revalidates `/account/orders` and `/account`, plus that product tag and `products`. Cancellation revalidates `/account/orders`, the order detail path, `/account`, each affected product tag, and `products`. Review submission revalidates the product tag and `products`. Wishlist toggling revalidates `/account/wishlist` and `/account` only; it does not revalidate product tags.

Reservation, wishlist, and race specs reach the controls through `openBuyerSandbox(page)` in `tests/e2e/helpers/fixtures.ts`; the helper centralizes the sandbox navigation. When the real product page is ready, add a `productId` argument and switch its navigation line to:

```ts
await page.goto(`/products/${encodeURIComponent(productId)}`);
```

Pass each fixture’s product ID to the helper and replace its sandbox-heading assertion with a product-page assertion. Delete `src/app/account/dev-sandbox/` before final merge.

Known limitations: the login rate limiter is in-memory; reservations do not expire automatically; reviews require a `COMPLETED` order, which the vendor flow must produce.
