import { expect, test } from "@playwright/test";
import { prisma } from "../../src/lib/db";
import {
  cleanupTrackedE2EData,
  createBuyer,
  createPublishedProduct,
  openBuyerSandbox,
  signIn,
} from "./helpers/fixtures";

test.describe("reservation race", () => {
  test.setTimeout(60000);
  test.skip(!process.env.DATABASE_URL, "requires a configured test database");
  test.afterAll(cleanupTrackedE2EData);

  test("two buyers racing for the final unit produce one order", async ({ page, browser }) => {
    const firstBuyer = await createBuyer("race-first");
    const secondBuyer = await createBuyer("race-second");
    const product = await createPublishedProduct({
      label: "race-one-stock",
      stock: 1,
    });

    const secondContext = await browser.newContext({ baseURL: "http://localhost:3000" });
    try {
      const secondPage = await secondContext.newPage();
      await Promise.all([signIn(page, firstBuyer.email), signIn(secondPage, secondBuyer.email)]);
      await Promise.all([
        openBuyerSandbox(page, product),
        openBuyerSandbox(secondPage, product),
      ]);

      const firstProductCard = page.getByRole("listitem").filter({ hasText: product.title });
      const secondProductCard = secondPage
        .getByRole("listitem")
        .filter({ hasText: product.title });
      const productCards = [firstProductCard, secondProductCard];
      const firstReserve = firstProductCard.getByRole("button", { name: "Reserve" });
      const secondReserve = secondProductCard.getByRole("button", { name: "Reserve" });
      await Promise.all([expect(firstReserve).toBeEnabled(), expect(secondReserve).toBeEnabled()]);
      await Promise.all([firstReserve.click(), secondReserve.click()]);

      const outcomes = await Promise.all(
        productCards.map(async (productCard) => {
          const status = productCard.getByRole("status");
          const alert = productCard.getByRole("alert");
          await expect(status.or(alert)).toBeVisible();
          const success = (await status.count()) > 0;
          return {
            success,
            error: success ? null : await alert.textContent(),
          };
        }),
      );
      expect(outcomes.filter(({ success }) => success)).toHaveLength(1);
      expect(outcomes.filter(({ error }) => error === "Not enough stock")).toHaveLength(1);

      const stock = await prisma.product.findUniqueOrThrow({
        where: { id: product.id },
        select: { stock: true },
      });
      expect(stock.stock).toBe(0);
      const matchingOrders = await prisma.order.count({
        where: {
          buyerId: { in: [firstBuyer.id, secondBuyer.id] },
          items: { some: { productId: product.id } },
        },
      });
      expect(matchingOrders).toBe(1);
    } finally {
      await secondContext.close();
    }
  });
});
