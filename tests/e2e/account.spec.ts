import { expect, test, type Locator, type Page } from "@playwright/test";
import { prisma } from "../../src/lib/db";
import {
  addWishlistItem,
  cleanupTrackedE2EData,
  createBuyer,
  createPublishedProduct,
  createReservation,
  markOrderCompleted,
  signIn,
} from "./helpers/fixtures";

async function tabUntilFocused(page: Page, locator: Locator): Promise<void> {
  for (let attempt = 0; attempt < 20; attempt += 1) {
    await page.keyboard.press("Tab");
    if (await locator.evaluate((element) => element === document.activeElement)) return;
  }
  throw new Error("Keyboard navigation did not reach the expected account control.");
}

test.describe("buyer account pages", () => {
  test.setTimeout(60000);
  test.skip(!process.env.DATABASE_URL, "requires a configured test database");
  test.afterAll(cleanupTrackedE2EData);

  test("shows overview counts, filters orders, and renders the owner's order detail", async ({
    page,
  }) => {
    const owner = await createBuyer("account-owner", "Account Flow Buyer");
    const product = await createPublishedProduct({
      label: "account-order",
      stock: 10,
    });
    const reservedOrderId = await createReservation(owner.id, product.id);
    const completedOrderId = await createReservation(owner.id, product.id, 2);
    await markOrderCompleted(completedOrderId);
    await addWishlistItem(owner.id, product.id);

    await signIn(page, owner.email);
    await expect(page.getByRole("heading", { name: "Welcome, Account Flow Buyer" })).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Account", exact: true })).toContainText(
      "Account Flow Buyer",
    );
    await expect(page.getByRole("button", { name: "Sign out", exact: true })).toHaveCount(1);
    await expect(
      page.getByRole("navigation", { name: "Account", exact: true }).getByRole("link", {
        name: "Buyer account",
      }),
    ).toBeVisible();
    await expect(page.getByRole("link", { name: /Active reservations/ })).toContainText("1");
    await expect(page.getByRole("link", { name: /Completed orders/ })).toContainText("1");
    await expect(page.getByRole("link", { name: /Wishlist items/ })).toContainText("1");

    const accountNav = page.getByRole("navigation", { name: "Buyer account" });
    const overviewLink = accountNav.getByRole("link", { name: "Overview" });
    await expect(overviewLink).toHaveAttribute("aria-current", "page");
    await tabUntilFocused(page, overviewLink);
    await expect
      .poll(() => overviewLink.evaluate((element) => element.matches(":focus-visible")))
      .toBe(true);

    await Promise.all([
      page.waitForURL(/\/account\/orders(?:[/?#]|$)/),
      accountNav.getByRole("link", { name: "My orders" }).click(),
    ]);
    await expect(page.getByRole("heading", { name: "My orders" })).toBeVisible();
    await expect(page.getByRole("link", { name: reservedOrderId, exact: true })).toBeVisible();
    await expect(page.getByRole("link", { name: completedOrderId, exact: true })).toBeVisible();

    await page.getByLabel("Filter by status").selectOption("COMPLETED");
    await page.getByRole("button", { name: "Apply filter" }).click();
    await expect(page.getByRole("link", { name: completedOrderId, exact: true })).toBeVisible();
    await expect(page.getByRole("link", { name: reservedOrderId, exact: true })).toHaveCount(0);

    await page.goto(`/account/orders/${encodeURIComponent(reservedOrderId)}`);
    await expect(page.getByRole("heading", { name: "Order details" })).toBeVisible();
    await expect(page.getByText(product.title, { exact: true })).toBeVisible();
    await expect(page.getByText(product.vendorName, { exact: true })).toBeVisible();
    const cancelButton = page.getByRole("button", { name: "Cancel reservation" });
    await tabUntilFocused(page, cancelButton);
    await expect
      .poll(() => cancelButton.evaluate((element) => element.matches(":focus-visible")))
      .toBe(true);

    const stockAfterFixtures = await prisma.product.findUniqueOrThrow({
      where: { id: product.id },
      select: { stock: true },
    });
    expect(stockAfterFixtures.stock).toBe(7);
  });

  test("hides another buyer's order and treats malformed ids as not found", async ({ page }) => {
    const owner = await createBuyer("account-private-owner");
    const otherBuyer = await createBuyer("account-private-visitor");
    const product = await createPublishedProduct({
      label: "account-private",
      stock: 2,
    });
    const orderId = await createReservation(owner.id, product.id);

    await signIn(page, otherBuyer.email);
    await page.goto(`/account/orders/${encodeURIComponent(orderId)}`);
    await expect(page.getByRole("heading", { name: /We couldn’t find that account page/ })).toBeVisible();
    await expect(page.getByText(product.title, { exact: true })).toHaveCount(0);
    await expect(page.getByText(orderId, { exact: true })).toHaveCount(0);

    await page.goto("/account/orders/not-a-real-id");
    await expect(page.getByRole("heading", { name: /We couldn’t find that account page/ })).toBeVisible();
  });
});
