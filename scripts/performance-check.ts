import { Client } from "pg";
const url = process.env.DATABASE_URL;
if (!url) { console.log("DATABASE_URL unavailable; EXPLAIN ANALYZE checks not run."); process.exit(0); }
const client = new Client({ connectionString: url });
try {
  await client.connect();
  const plans = [
    ["Published catalogue, newest first", `EXPLAIN (ANALYZE, BUFFERS, FORMAT TEXT) SELECT "id", "title", "priceCents", "createdAt" FROM "Product" WHERE "status" = 'PUBLISHED' ORDER BY "createdAt" DESC, "id" DESC LIMIT 13`],
    ["Published products by category", `EXPLAIN (ANALYZE, BUFFERS, FORMAT TEXT) SELECT "id", "title" FROM "Product" WHERE "status" = 'PUBLISHED' AND "categoryId" = (SELECT "id" FROM "Category" ORDER BY "id" LIMIT 1) ORDER BY "createdAt" DESC LIMIT 25`],
    ["Vendor order list", `EXPLAIN (ANALYZE, BUFFERS, FORMAT TEXT) SELECT o."id", o."createdAt" FROM "Order" o JOIN "OrderItem" i ON i."orderId" = o."id" JOIN "Product" p ON p."id" = i."productId" WHERE p."vendorId" = (SELECT "id" FROM "Vendor" ORDER BY "id" LIMIT 1) ORDER BY o."createdAt" DESC LIMIT 25`],
  ] as const;
  for (const [label, query] of plans) { const result = await client.query(query); console.log(`\n## ${label}\n${result.rows.map((row) => row["QUERY PLAN"]).join("\n")}`); }
} finally { await client.end(); }
