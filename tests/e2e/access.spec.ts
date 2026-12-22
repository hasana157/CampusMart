import { expect, test } from "@playwright/test";
import {
  cleanupTrackedE2EData,
  createBuyer,
  signIn,
  signInWithNext,
} from "./helpers/fixtures";

test.describe("route access and safe redirects", () => {
  test.skip(!process.env.DATABASE_URL, "requires a configured test database");
  test.afterAll(cleanupTrackedE2EData);

  test("signed-out visitors are redirected to login with the requested protected path", async ({
    page,
  }) => {
    for (const path of ["/account", "/vendor/dashboard", "/admin"]) {
      await page.goto(path);
      const current = new URL(page.url());
      expect(current.pathname).toBe("/login");
      expect(current.searchParams.get("next")).toBe(path);
      await page.context().clearCookies();
    }
  });

  test("a buyer is redirected home from vendor and admin routes", async ({ page }) => {
    const buyer = await createBuyer("role-guard");
    await signIn(page, buyer.email);

    for (const path of ["/vendor/dashboard", "/admin"]) {
      await page.goto(path);
      await expect(page).toHaveURL("/");
    }
  });

  test("unsafe login destinations stay on the same site", async ({ page, baseURL }) => {
    const buyer = await createBuyer("unsafe-next");

    for (const destination of ["//evil.com", "https://evil.com"]) {
      await page.context().clearCookies();
      await signInWithNext(page, buyer.email, buyer.password, destination);
      await expect(page).toHaveURL(/\/account$/);
      expect(new URL(page.url()).origin).toBe(baseURL ?? "http://localhost:3000");
    }
  });

  test("signed-in buyers are redirected away from login and registration", async ({ page }) => {
    const buyer = await createBuyer("auth-pages");
    await signIn(page, buyer.email);

    for (const path of ["/login", "/register"]) {
      await page.goto(path);
      await expect(page).toHaveURL(/\/account$/);
    }
  });
});
