# Buyer actions: reservations, wishlist, and reviews

These actions are server entry points. They validate their inputs and always get the buyer ID from the signed-in session. A hidden form field or browser-supplied ID is never used as the owner.

## Action contracts

### Reserve a product

`reserveProduct(productId, qty)` takes a non-empty product ID and an integer quantity from 1 through 10. Only a signed-in BUYER can reserve.

- Success: `{ ok: true, orderId }`
- Failure: `{ ok: false, error, fieldErrors? }`
- A published product from an approved vendor must have enough stock. Invalid input, an unavailable product, insufficient stock, a missing session, and a non-buyer role all return a readable failure.

The order total is calculated from the current product price on the server. Its `OrderItem` stores the quantity and unit-price snapshot.

### Cancel a reservation

`cancelReservation(orderId)` takes a non-empty order ID. Only the owning buyer can cancel, and only while the order is `RESERVED`.

- Success: `{ ok: true }`
- Failure: `{ ok: false, error, fieldErrors? }`

A repeated cancellation is a failure with no stock change. The order status update and stock restoration are committed together.

### Toggle a wishlist item

`toggleWishlist(productId)` takes a non-empty product ID and requires a signed-in BUYER.

- Success: `{ ok: true, wishlisted }`, where `wishlisted` is the new state
- Failure: `{ ok: false, error, fieldErrors? }`
- Adding requires a `PUBLISHED` product; removing an existing item is always allowed.
- A simultaneous duplicate add is resolved by the database's unique `(userId, productId)` constraint and returns the already-added state.

### Post a product review

`postReview(productId, formData)` reads `rating` (an integer from 1 through 5) and an optional `comment` (trimmed, at most 1000 characters). Only a BUYER with a `COMPLETED` order containing that product may review it.

- Success: `{ ok: true, reviewId }`
- Failure: `{ ok: false, error, fieldErrors? }`
- The database's unique `(productId, userId)` constraint enforces one review per buyer and product. A duplicate receives a friendly message.

The comment is stored in the schema's `Review.body` field.

## Transaction and concurrency design

Reservation makes a single conditional `Product.updateMany`: the product ID, available stock, `PUBLISHED` status, and `APPROVED` vendor are all part of its `WHERE` condition. It decrements stock only if that whole condition matches. The product price is then read and the order plus its item are created in the same Prisma transaction. A zero-row update creates no order. Any later error rolls back the decrement as well.

PostgreSQL's default `READ COMMITTED` isolation level locks the product row for the update. If another transaction has the row locked, this update waits. Once the lock is released, PostgreSQL rechecks the `WHERE` condition against the latest row version before applying the decrement. Therefore, a second reservation cannot decrement stock that the first reservation has already consumed.

Cancellation uses the same compare-and-set idea on the order: only one transaction can change a buyer-owned `RESERVED` order to `CANCELLED`. Only that transaction restores the stored item quantities, and the status change plus all inventory increments roll back together on error.

Wishlist additions rely on the unique key to arbitrate concurrent inserts. Reviews rely on their unique key to prevent duplicate submissions. In both cases, the losing request returns a normal action result rather than leaking a database error.

## Local concurrency checks

The integration suite creates and removes its own users, vendor, category, product, orders, and order items. With local PostgreSQL available and `DATABASE_URL` set in the shell, run:

```sh
npm test -- tests/integration/reserve-concurrency.test.ts
```

The demo creates 20 buyers and runs the same five-unit race in a readable table:

```sh
npx tsx --env-file=.env.local scripts/concurrency-demo.ts
```

Both helpers refuse to run when `NODE_ENV` is `production`.
