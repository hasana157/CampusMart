import { expect as playwrightExpect, test as playwrightTest } from "@playwright/test";

playwrightTest.describe("authentication", () => {
  playwrightTest.skip(!process.env.DATABASE_URL, "requires a configured test database");

  playwrightTest("register, sign out, then sign in again", async ({ page }) => {
    const email = `auth-e2e-${Date.now()}@example.edu`;
    const password = "campusmart123";

    await page.goto("/register");
    await page.getByLabel("Name", { exact: true }).fill("Browser Test Buyer");
    await page.getByLabel("Email", { exact: true }).fill(email);
    await page.getByLabel("Account type").selectOption("BUYER");
    await page.getByLabel("Password", { exact: true }).fill(password);
    await page.getByLabel("Confirm password").fill(password);
    await page.getByRole("button", { name: "Create account" }).click();

    await playwrightExpect(page).toHaveURL(/\/account$/);
    await page.getByRole("button", { name: "Sign out" }).click();
    await playwrightExpect(page).toHaveURL("/");

    await page.goto("/login");
    await page.getByLabel("Email", { exact: true }).fill(email);
    await page.getByLabel("Password", { exact: true }).fill(password);
    await page.getByRole("button", { name: "Sign in" }).click();
    await playwrightExpect(page).toHaveURL(/\/account$/);
  });
});
