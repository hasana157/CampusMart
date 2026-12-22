# Performance evidence

Run `npm run performance:check` against a local database to capture three `EXPLAIN ANALYZE` plans. Plans are intentionally not checked in because no database run was performed for this package. The vendor storefront query loads its published products and related first images, categories, and review counts in one Prisma relation query instead of querying each product separately.
