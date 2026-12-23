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

## Authentication

## Deployment

## Decisions
