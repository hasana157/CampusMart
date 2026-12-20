-- Data-integrity constraints that Prisma's schema language cannot express.
-- Applied through a hand-edited migration (see CODEX_PROMPT.md, step 4).
-- The CHECK on stock is the database-level safety net behind the atomic
-- reservation (UPDATE ... WHERE stock >= qty): stock can never go negative,
-- even if application code has a bug.

ALTER TABLE "Product"
  ADD CONSTRAINT "Product_stock_non_negative" CHECK ("stock" >= 0);

ALTER TABLE "Product"
  ADD CONSTRAINT "Product_price_positive" CHECK ("priceCents" > 0);

ALTER TABLE "OrderItem"
  ADD CONSTRAINT "OrderItem_quantity_positive" CHECK ("quantity" > 0);

ALTER TABLE "Review"
  ADD CONSTRAINT "Review_rating_range" CHECK ("rating" BETWEEN 1 AND 5);
