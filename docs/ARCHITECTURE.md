# CampusMart Architecture

## Overview

## Data Flow

## Routing

| Route | Rendering strategy | Data source |
| --- | --- | --- |
| `/` | ISR, revalidated every 60 seconds | Featured published products, top-level categories, and approved vendors from the typed mock query layer |
| `/products` | Dynamic rendering for URL search parameters; product data is cached | Published products and approved-vendor checks from `src/lib/queries/products.ts` |
| `/products/[id]` | ISR every 60 seconds; product IDs are generated at build time, with tagged on-demand revalidation | Product, category, vendor, and review query helpers |
| `/categories/[...path]` | ISR every 60 seconds; top-level category paths are generated at build time | Category tree and published products from the query helpers |
| `/vendors` | ISR every 60 seconds | Approved vendors from `src/lib/queries/vendors.ts` |
| `/vendors/[slug]` | ISR every 60 seconds; approved vendor slugs are generated at build time | Approved vendor and published vendor products |
| `/help/[[...slug]]` | SSG; only generated article paths are served (`dynamicParams = false`) | Static help article query data |
| `/login`, `/register` | Static route pages inside the centered auth layout | Existing auth pages; authentication behavior is owned by Member 2 |
| `/account`, `/account/orders`, `/account/wishlist` | Static in the current build with the placeholder auth contract; role-gated at the layout boundary | Member 2's `requireRole("BUYER")` contract and existing account pages |
| `/account/orders/[orderId]` | Dynamic; role-gated at the layout boundary | Member 2's `requireRole("BUYER")` contract and existing order page |
| `/vendor/dashboard`, `/vendor/orders`, `/vendor/products`, `/vendor/products/new` | Static in the current build with the placeholder auth contract; role-gated at the layout boundary | Member 2's `requireRole("VENDOR")` contract and existing vendor pages |
| `/vendor/products/[id]/edit` | Dynamic; role-gated at the layout boundary | Member 2's `requireRole("VENDOR")` contract and existing edit page |
| `/admin/**` | Static in the current build with the placeholder auth contract; role-gated at the layout boundary | Member 2's `requireRole("ADMIN")` contract and admin pages |
| `/sitemap.xml`, `/robots.txt` | Generated and cached metadata routes | Public product, vendor, category, and help query data; robots rules exclude private areas and APIs |
| `/shop/:id` | Permanent 308 redirect | Redirects to `/products/:id` |
| `/old-help/:path*` | Temporary 307 redirect | Redirects to `/help/:path*` |
| `/s/:slug` | Rewrite; browser URL is preserved | Serves `/vendors/:slug` |

## Database

- PostgreSQL is the primary data store. `docker-compose.yml` provides a local PostgreSQL 16
  service, while CI uses PostgreSQL 17.
- `prisma/schema.prisma` defines the application models and enum types. The schema covers
  users and roles, vendors, category hierarchy, products and images, orders and order items,
  reviews, and wishlists.
- `prisma/migrations/` contains the versioned SQL migrations. `prisma.config.ts` selects the
  migration path and database URL.
- `src/lib/db.ts` creates the shared Prisma client using the PostgreSQL adapter.
- `prisma/seed.ts` deterministically wipes and recreates demo data. The seed produces users,
  vendors, categories, products, images, orders, order items, reviews, and wishlist rows.
- Database scripts provide migration, generation, seeding, verification, reset, Studio, and
  performance checks. `scripts/db-reset.ts` rejects non-local or unrelated database names.

## Authentication

- Authentication actions in `src/lib/auth/actions.ts` validate login and registration input,
  hash passwords with bcrypt, and create or delete the session cookie.
- `src/lib/auth/session-token.ts` signs session payloads with HMAC-SHA256 and validates expiry,
  role, and signature. The `cm_session` cookie is HTTP-only, same-site lax, and secure in
  production.
- `AUTH_SECRET` must be at least 32 characters in production. Development uses a documented
  development-only fallback.
- `src/proxy.ts` protects `/account`, `/vendor`, and `/admin` routes, redirects signed-out users
  to login, and checks role access before requests reach protected pages.
- `src/lib/auth/session.ts` provides `getSession()` and `requireRole()` for server components.
  `safeRedirect()` prevents open redirects after login or registration.

## Deployment

- CI runs on pull requests with PostgreSQL 17. It installs dependencies, generates Prisma,
  applies migrations, seeds the database, generates Next.js types, and runs lint, typecheck,
  unit tests, and a production build.
- Production configuration requires `DATABASE_URL`, `DIRECT_URL`, and a long random
  `AUTH_SECRET`. `NEXT_PUBLIC_APP_URL` and `REVALIDATE_SECRET` are also supported by the
  environment contract.
- Deployment should run `npm run db:generate`, apply migrations with
  `npx prisma migrate deploy`, build with `npm run build`, and start with `npm run start`.
- `/api/health` runs a database query and returns HTTP 200 only when PostgreSQL is reachable.
- Environment files and generated test artifacts are not deployment inputs and must not be
  committed.

## Decisions
