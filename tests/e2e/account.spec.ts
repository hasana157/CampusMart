import { expect, test } from "@playwright/test";

test.describe("buyer account", () => {
  test.skip(!process.env.DATABASE_URL, "requires a configured test database");

  test("registers and navigates the buyer account area", async ({ page }) => {
    const email = `buyer-account-${Date.now()}@example.edu`;
    const password = "campusmart123";

    await page.goto("/register?next=%2Faccount");
    await page.getByLabel("Name", { exact: true }).fill("Account Flow Buyer");
    await page.getByLabel("Email", { exact: true }).fill(email);
    await page.getByLabel("Account type").selectOption("BUYER");
    await page.getByLabel("Password", { exact: true }).fill(password);
    await page.getByLabel("Confirm password").fill(password);
    await page.getByRole("button", { name: "Create account" }).click();

    await expect(page).toHaveURL(/\/account$/);
    await expect(page.getByRole("heading", { name: "Welcome, Account Flow Buyer" })).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Account" })).toContainText("Account Flow Buyer");
    await page.getByRole("link", { name: "My orders" }).click();
    await expect(page).toHaveURL(/\/account\/orders$/);
    await expect(page.getByRole("heading", { name: "My orders" })).toBeVisible();
    await page.getByRole("link", { name: "Wishlist" }).click();
    await expect(page).toHaveURL(/\/account\/wishlist$/);
    await expect(page.getByRole("heading", { name: "Wishlist" })).toBeVisible();
    await page.getByRole("button", { name: "Sign out" }).first().click();
    await expect(page).toHaveURL("/");
  });
});
