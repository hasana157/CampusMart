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
import { ProductBuyerPanel } from "@/components/buyer/product-buyer-panel";

<ProductBuyerPanel productId={product.id} stock={product.stock} />
```

The panel receives only the public product ID and stock. It loads wishlist and review state itself.

## Static/ISR compatibility

- **ReserveForm:** It has no session prop and does not read cookies. The session is checked only when `reserveProduct` runs after submission. It can render on a static/ISR product page as-is. The buyer’s order link is returned by the action.
- **ProductBuyerPanel:** Render `<ProductBuyerPanel productId={product.id} stock={product.stock} />` on the product page. It fetches `/api/buyer/product-state` in the browser with `cache: "no-store"` and an abort signal. That endpoint is dynamic and returns personalized state with `Cache-Control: no-store`; this client-side request does not make the product page dynamic, so the route can stay static/ISR. Wishlist initial state, review eligibility, and an existing review come from that per-request response, not from product-page props or shared ISR data. Failed or invalid responses are treated as signed out. After a successful review, the panel refetches and displays the saved review instead of the form.
- **CancelReservationButton:** It receives only an order ID and checks session, role, ownership, and active status in the action. It does not force a page dynamic by itself. It belongs on the buyer’s account order views, not a public product page; account pages already use the signed-in buyer’s order data to decide when to show it.
- **AccountMenu:** This is the public client menu. It fetches `/api/session` in the browser with `cache: "no-store"`; failed/invalid responses are treated as signed out. The API route is dynamic, but the client fetch does not make the page render request-bound. It can remain in the shared header of static/ISR pages; it does not import `getSession()` or `cookies()`.

## Revalidation and test handoff

Tag the product data with `product(productId)` (`product:<id>`) from `@/lib/cache-tags`; tag product-list data with `products`. Reservation revalidates `/account/orders` and `/account`, plus that product tag and `products`. Cancellation revalidates `/account/orders`, the order detail path, `/account`, each affected product tag, and `products`. Review submission revalidates the product tag and `products`. Wishlist toggling revalidates `/account/wishlist` and `/account` only; it does not revalidate product tags.

Reservation, wishlist, and race specs reach the controls through `openBuyerSandbox(page, product)` in `tests/e2e/helpers/fixtures.ts`; the helper centralizes the sandbox navigation and confirms the fixture product is present. When the real product page is ready, switch its navigation line to:

```ts
await page.goto(`/products/${encodeURIComponent(product.id)}`);
```

The specs already pass their fixture product to the helper; replace its sandbox-heading assertion with a product-page assertion. Delete `src/app/account/dev-sandbox/` before final merge.

Known limitations: the login rate limiter is in-memory; reservations do not expire automatically; reviews require a `COMPLETED` order, which the vendor flow must produce.
