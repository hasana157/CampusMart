import { expect, test } from "@playwright/test";
import { prisma } from "../../src/lib/db";
import {
  cleanupTrackedE2EData,
  createBuyer,
  createPublishedProduct,
  openBuyerSandbox,
  signIn,
} from "./helpers/fixtures";

test.describe("buyer reservations", () => {
  test.skip(!process.env.DATABASE_URL, "requires a configured test database");
  test.afterAll(cleanupTrackedE2EData);

  test("reserves through the sandbox and opens the new reserved order", async ({ page }) => {
    const buyer = await createBuyer("reserve-flow");
    const product = await createPublishedProduct({
      label: "reserve-flow",
      stock: 3,
    });
    await signIn(page, buyer.email);
    await openBuyerSandbox(page, product);

    const productCard = page.getByRole("listitem").filter({ hasText: product.title });
    await expect(productCard).toBeVisible();
    await productCard.getByRole("button", { name: "Reserve" }).click();
    const reservationStatus = productCard.getByRole("status");
    await expect(reservationStatus).toContainText("Reservation placed.");
    await reservationStatus.getByRole("link", { name: "View your order" }).click();

    await expect(page).toHaveURL(/\/account\/orders\/[^/]+$/, { timeout: 20000 });
    await expect(page.getByRole("heading", { name: "Order details" })).toBeVisible({
      timeout: 20000,
    });
    await expect(page.getByText(product.title, { exact: true })).toBeVisible();
    await expect(page.getByText("Reserved", { exact: true }).first()).toBeVisible();
    const stock = await prisma.product.findUniqueOrThrow({
      where: { id: product.id },
      select: { stock: true },
    });
    expect(stock.stock).toBe(2);
  });

  test("disables reservation controls when the product is out of stock", async ({ page }) => {
    const buyer = await createBuyer("reserve-empty");
    const product = await createPublishedProduct({
      label: "reserve-empty",
      stock: 0,
    });
    await signIn(page, buyer.email);
    await openBuyerSandbox(page, product);

    const productCard = page.getByRole("listitem").filter({ hasText: product.title });
    await expect(productCard.getByRole("button", { name: "Out of stock" })).toBeDisabled();
    await expect(productCard.getByLabel("Quantity")).toBeDisabled();
  });

  test("caps a requested quantity to available stock", async ({ page }) => {
    const buyer = await createBuyer("reserve-cap");
    const product = await createPublishedProduct({
      label: "reserve-cap",
      stock: 2,
    });
    await signIn(page, buyer.email);
    await openBuyerSandbox(page, product);

    const productCard = page.getByRole("listitem").filter({ hasText: product.title });
    const quantity = productCard.getByLabel("Quantity");
    await quantity.fill("10");
    await expect(quantity).toHaveValue("2");
    await productCard.getByRole("button", { name: "Reserve" }).click();

    const status = productCard.getByRole("status");
    await expect(status).toContainText("Reservation placed.");
    const href = await status.getByRole("link", { name: "View your order" }).getAttribute("href");
    if (!href) throw new Error("The reservation result did not include its order link.");
    const orderId = decodeURIComponent(href.split("/").pop() ?? "");
    await expect(orderId).not.toBe("");

    const orderItem = await prisma.orderItem.findFirstOrThrow({
      where: { orderId, productId: product.id },
      select: { quantity: true },
    });
    expect(orderItem.quantity).toBe(2);
    const stock = await prisma.product.findUniqueOrThrow({
      where: { id: product.id },
      select: { stock: true },
    });
    expect(stock.stock).toBe(0);
  });

  test("confirms cancellation inline and restores stock", async ({ page }) => {
    const buyer = await createBuyer("cancel-reservation");
    const product = await createPublishedProduct({
      label: "cancel-reservation",
      stock: 1,
    });
    await signIn(page, buyer.email);
    await openBuyerSandbox(page, product);

    const productCard = page.getByRole("listitem").filter({ hasText: product.title });
    await productCard.getByRole("button", { name: "Reserve" }).click();
    const status = productCard.getByRole("status");
    await expect(status).toContainText("Reservation placed.");
    await status.getByRole("link", { name: "View your order" }).click();

    await expect(page).toHaveURL(/\/account\/orders\/[^/]+$/, { timeout: 20000 });
    await expect(page.getByRole("button", { name: "Cancel reservation" })).toBeVisible({
      timeout: 20000,
    });
    await page.getByRole("button", { name: "Cancel reservation" }).click();
    await expect(
      page.getByText("Cancel this reservation and return its items to stock?"),
    ).toBeVisible();
    await page.getByRole("button", { name: "Confirm cancellation" }).click();
    await expect(page.getByText("Cancelled", { exact: true }).first()).toBeVisible();

    const order = await prisma.order.findFirstOrThrow({
      where: { buyerId: buyer.id, items: { some: { productId: product.id } } },
      select: { status: true },
    });
    expect(order.status).toBe("CANCELLED");
    const stock = await prisma.product.findUniqueOrThrow({
      where: { id: product.id },
      select: { stock: true },
    });
    expect(stock.stock).toBe(1);
  });

  test("a signed-out visit to the reservation sandbox prompts sign-in", async ({ page }) => {
    await page.goto("/account/dev-sandbox");
    await expect(page).toHaveURL(/\/login\?next=%2Faccount%2Fdev-sandbox$/);
    await expect(page.getByRole("heading", { name: "Welcome back" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Sign in" })).toBeVisible();
  });
});
