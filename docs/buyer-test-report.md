# Buyer E2E test report

## Running the tests

Start the local database and configure `DATABASE_URL` in `.env.local`:

```sh
docker compose up -d
npx prisma db push
npm run test:e2e
```

The Playwright specs skip when `DATABASE_URL` is not present in the test process. The E2E
fixtures create unique `e2e-<run-id>-...` users and related records. Per-spec `afterAll` hooks
remove their tracked records. To remove leftovers after an interrupted run, pass its run ID (the
default is `local`):

```sh
npx tsx scripts\e2e-cleanup.ts local
```

## Playwright results

The complete Chromium suite ran twice with two workers. All 24 tests passed in both runs; the
second run confirmed the suite did not depend on data left by the first.

| Spec | What it proves | Result |
| --- | --- | --- |
| `auth.spec.ts` | Buyer and vendor registration destinations, duplicate registration, generic invalid-password response, five-failure rate limit, sign-out/sign-in, missing and tampered cookies, and keyboard/error accessibility for login and registration. | 8/8 passed in each run |
| `access.spec.ts` | Protected-route login redirects, buyer role restrictions, unsafe `next` values staying same-site, and signed-in redirects away from auth pages. | 4/4 passed in each run |
| `account.spec.ts` | Overview counts, active navigation, order status filtering, owner order details, cross-buyer and malformed-ID not-found behavior, and keyboard focus on account/order controls. | 2/2 passed in each run |
| `reservation.spec.ts` | Sandbox reservation and order status, stock decrement, out-of-stock controls, quantity cap, inline cancellation and stock restoration, and signed-out sign-in prompt. | 5/5 passed in each run |
| `wishlist.spec.ts` | Add/remove persistence, wishlist rendering, and optimistic rollback after a forced Server Action failure. | 2/2 passed in each run |
| `reviews.spec.ts` | Completed-order eligibility, keyboard access to the rating/comment form, invalid-rating feedback, successful review display, and friendly duplicate rejection. | 2/2 passed in each run |
| `race.spec.ts` | Two buyer contexts racing for the final unit produce one successful reservation, one clean stock failure, stock zero, and one order. | 1/1 passed in each run |

Each spec was run at least twice as part of the full-suite runs. The test command used for both
complete runs was:

```sh
npm run test:e2e -- --workers=2
```

## Unit and integration results

`npm test` passed with **14 test files and 42 tests**: 38 unit tests and all 4 real-PostgreSQL
reservation concurrency integration tests. One initial full run hit the integration file's existing
5-second test timeout while the machine was under load; the integration file passed alone and the
subsequent full Vitest run passed.

## Concurrency demo

Run the local demonstration with:

```sh
npx tsx --env-file=.env.local scripts\concurrency-demo.ts
```

Observed result: **5 reserved**, **15 failed with `Not enough stock`**, **5 orders created**, and
**0 stock remaining** (20 buyers competing for 5 units).

## Known limitations

- The login rate limiter is in-memory and per process; it is not a distributed rate limiter.
- Reservations do not expire automatically.
- The product detail page belongs to Member 2, so reservation and wishlist controls are exercised
  through the development-only buyer action sandbox.
- The sandbox itself is buyer-protected. Signed-out coverage verifies it redirects to the login
  page and presents the sign-in form rather than exercising a public reservation control.
- E2E and integration tests need a running local PostgreSQL database. E2E tests skip when
  `DATABASE_URL` is absent.
- Role-mismatched vendor/admin routes currently redirect to `/`, as implemented by the shared
  route proxy.

## Bugs found and fixed

- No application bug was uncovered that required changing the allowed account or buyer UI files.
- The tests were tightened to scope alerts and status messages to their forms/product cards so
  Next.js's route-announcer elements cannot produce false matches.
- Rate-limit attempts reload the form between submissions, ensuring each assertion observes a
  fresh action result while the server-side rate-limit window remains intact.
- The duplicate-review check submits from a second already-rendered form after the first review
  succeeds. This exercises the unique-constraint rejection without relying on concurrent UI
  revalidation timing.
- The account checks are split into overview/orders and ownership cases to keep each browser flow
  independent. The wishlist test waits for the optimistic action to finish before navigating, so
  it asserts persisted state rather than a transient optimistic update.

No `data-testid` attributes or application source changes were needed.
