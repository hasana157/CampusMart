import { expect, test } from "@playwright/test";
import { prisma } from "../../src/lib/db";
import {
  cleanupTrackedE2EData,
  createBuyer,
  createPublishedProduct,
  openBuyerSandbox,
  signIn,
} from "./helpers/fixtures";

test.describe("buyer wishlist", () => {
  test.skip(!process.env.DATABASE_URL, "requires a configured test database");
  test.afterAll(cleanupTrackedE2EData);

  test("adds a product, removes it from the wishlist, and persists the removal", async ({
    page,
  }) => {
    const buyer = await createBuyer("wishlist-flow");
    const product = await createPublishedProduct({
      label: "wishlist-flow",
      stock: 4,
    });
    await signIn(page, buyer.email);
    await openBuyerSandbox(page, product);

    const productCard = page.getByRole("listitem").filter({ hasText: product.title });
    const addButton = productCard.getByRole("button", { name: "Add to wishlist" });
    await expect(addButton).toHaveAttribute("aria-pressed", "false");
    await addButton.click();
    await expect(
      productCard.getByRole("button", { name: "Remove from wishlist" }),
    ).toHaveAttribute("aria-pressed", "true");
    await expect(
      productCard.getByRole("button", { name: "Remove from wishlist" }),
    ).toBeEnabled();

    await page.reload();
    const reloadedProductCard = page.getByRole("listitem").filter({ hasText: product.title });
    const reloadedWishlistButton = reloadedProductCard.getByRole("button", {
      name: "Remove from wishlist",
    });
    await expect(reloadedWishlistButton).toHaveAttribute("aria-pressed", "true");
    await expect(reloadedWishlistButton).toBeEnabled();

    await page.goto("/account/wishlist");
    await expect(page.getByRole("heading", { name: "Wishlist" })).toBeVisible();
    await expect(
      page.getByText("Remove saved products here whenever you’re done with them."),
    ).toBeVisible();
    await expect(page.getByRole("link", { name: product.title })).toBeVisible();
    await expect(page.getByText(`In stock (${product.stock})`)).toBeVisible();
    await page.getByRole("button", { name: "Remove from wishlist" }).click();

    await expect(page.getByText("Your wishlist is empty.")).toBeVisible();
    await page.reload();
    await expect(page.getByText("Your wishlist is empty.")).toBeVisible();
    await expect(
      prisma.wishlistItem.findUnique({
        where: { userId_productId: { userId: buyer.id, productId: product.id } },
      }),
    ).resolves.toBeNull();
  });

  test("rolls an optimistic add back when the action request fails", async ({ page }) => {
    const buyer = await createBuyer("wishlist-failure");
    const product = await createPublishedProduct({
      label: "wishlist-failure",
      stock: 2,
    });
    await signIn(page, buyer.email);
    await openBuyerSandbox(page, product);

    await page.route("**/*", async (route) => {
      const request = route.request();
      if (request.method() === "POST" && request.headers()["next-action"]) {
        await route.fulfill({ status: 503, body: "Forced E2E action failure" });
      } else {
        await route.continue();
      }
    });

    const productCard = page.getByRole("listitem").filter({ hasText: product.title });
    const button = productCard.getByRole("button", { name: "Add to wishlist" });
    await button.click();
    await expect(
      page.getByText("Unable to update your wishlist. Please try again."),
    ).toBeVisible();
    await expect(button).toHaveAttribute("aria-pressed", "false");
    await expect(
      prisma.wishlistItem.findUnique({
        where: { userId_productId: { userId: buyer.id, productId: product.id } },
      }),
    ).resolves.toBeNull();
  });
});
