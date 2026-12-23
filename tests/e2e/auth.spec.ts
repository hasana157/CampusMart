import { expect, test } from "@playwright/test";
import { SESSION_COOKIE_NAME } from "../../src/lib/auth/session-token";
import {
  E2E_PASSWORD,
  cleanupTrackedE2EData,
  createBuyer,
  signIn,
  uniqueE2EEmail,
} from "./helpers/fixtures";

async function tabUntilFocused(
  page: import("@playwright/test").Page,
  locator: import("@playwright/test").Locator,
): Promise<void> {
  for (let attempt = 0; attempt < 20; attempt += 1) {
    if (await locator.evaluate((element) => element === document.activeElement)) return;
    await page.keyboard.press("Tab");
  }
  throw new Error("Keyboard navigation did not reach the expected control.");
}

test.describe("authentication", () => {
  test.skip(!process.env.DATABASE_URL, "requires a configured test database");
  test.afterAll(cleanupTrackedE2EData);

  test("registers a buyer at the buyer home, then signs out and signs in", async ({ page }) => {
    const email = uniqueE2EEmail("register-buyer");
    await page.goto("/register");
    await page.getByLabel("Name", { exact: true }).fill("Browser Test Buyer");
    await page.getByLabel("Email", { exact: true }).fill(email);
    await page.getByLabel("Account type").selectOption("BUYER");
    await page.getByLabel("Password", { exact: true }).fill(E2E_PASSWORD);
    await page.getByLabel("Confirm password").fill(E2E_PASSWORD);
    await page.getByRole("button", { name: "Create account" }).click();

    await expect(page).toHaveURL(/\/account$/, { timeout: 20000 });
    await expect(
      page.getByRole("heading", { name: "Welcome, Browser Test Buyer" }),
    ).toBeVisible();
    await page.getByRole("navigation", { name: "Account", exact: true })
      .getByRole("button", { name: "Sign out" })
      .click();
    await expect(page).toHaveURL("/");

    await signIn(page, email);
    await expect(page.getByRole("heading", { name: "Welcome, Browser Test Buyer" })).toBeVisible();
  });

  test("registers a vendor at the vendor role home", async ({ page }) => {
    const email = uniqueE2EEmail("register-vendor");
    await page.goto("/register");
    await page.getByLabel("Name", { exact: true }).fill("Browser Test Vendor");
    await page.getByLabel("Email", { exact: true }).fill(email);
    await page.getByLabel("Account type").selectOption("VENDOR");
    await page.getByLabel("Password", { exact: true }).fill(E2E_PASSWORD);
    await page.getByLabel("Confirm password").fill(E2E_PASSWORD);
    await page.getByRole("button", { name: "Create account" }).click();

    await expect(page).toHaveURL(/\/vendor\/dashboard$/, { timeout: 20000 });
    
  });

  test("shows a friendly duplicate-email registration error", async ({ page }) => {
    const buyer = await createBuyer("duplicate-register");
    await page.goto("/register");
    await page.getByLabel("Name", { exact: true }).fill("Duplicate Account");
    await page.getByLabel("Email", { exact: true }).fill(buyer.email);
    await page.getByLabel("Password", { exact: true }).fill(E2E_PASSWORD);
    await page.getByLabel("Confirm password").fill(E2E_PASSWORD);
    await page.getByRole("button", { name: "Create account" }).click();

    const email = page.getByLabel("Email", { exact: true });
    await expect(page.getByText("An account with this email already exists.")).toBeVisible();
    await expect(email).toHaveAttribute("aria-invalid", "true");
    const describedBy = await email.getAttribute("aria-describedby");
    expect(describedBy).toBe("register-email-error");
    await expect(page.locator(`#${describedBy}`)).toBeVisible();
  });

  test("uses a generic message for an incorrect password", async ({ page }) => {
    const buyer = await createBuyer("wrong-password");
    await page.goto("/login");
    await page.getByLabel("Email", { exact: true }).fill(buyer.email);
    await page.getByLabel("Password", { exact: true }).fill("incorrect-password");
    await page.getByRole("button", { name: "Sign in" }).click();

    await expect(page.locator("form").getByRole("alert")).toHaveText(
      "Invalid email or password.",
    );
  });

  test("shows a rate-limit message after five failed logins", async ({ page }) => {
    const buyer = await createBuyer("rate-limit");
    await page.goto("/login");

    for (let attempt = 1; attempt <= 5; attempt += 1) {
      if (attempt > 1) await page.goto("/login");
      await page.getByLabel("Email", { exact: true }).fill(buyer.email);
      await page.getByLabel("Password", { exact: true }).fill("incorrect-password");
      await page.getByRole("button", { name: "Sign in" }).click();

      await expect(page.locator("form").getByRole("alert")).toHaveText(
        attempt === 5
          ? "Too many failed sign-in attempts. Try again later."
          : "Invalid email or password.",
        { timeout: 15000 },
      );
    }
  });

  for (const cookieState of ["missing", "tampered"] as const) {
    test(`${cookieState} session cookie redirects protected pages to login`, async ({
      page,
      baseURL,
    }) => {
      if (cookieState === "tampered") {
        await page.context().addCookies([
          {
            name: SESSION_COOKIE_NAME,
            value: "tampered.session.token",
            url: baseURL ?? "http://localhost:3000",
            httpOnly: true,
            sameSite: "Lax",
          },
        ]);
      }

      await page.goto("/account");
      await expect(page).toHaveURL(/\/login\?next=%2Faccount$/);
      await expect(page.getByRole("heading", { name: "Welcome back" })).toBeVisible();
    });
  }

  test("login and registration forms are keyboard reachable and announce errors", async ({
    page,
  }) => {
    const existingBuyer = await createBuyer("keyboard-register");

    await page.goto("/login");
    await page.keyboard.press("Tab");
    await expect(page.getByRole("banner").getByRole("link", { name: "CampusMart" })).toBeFocused();
    const loginEmail = page.getByLabel("Email", { exact: true });
    await tabUntilFocused(page, loginEmail);
    await expect
      .poll(() => loginEmail.evaluate((element) => element.matches(":focus-visible")))
      .toBe(true);
    await page.keyboard.press("Tab");
    await expect(page.getByLabel("Password", { exact: true })).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(page.getByRole("button", { name: "Show password" })).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(page.getByRole("button", { name: "Sign in" })).toBeFocused();

    await loginEmail.fill(uniqueE2EEmail("keyboard-login-error"));
    await page.getByLabel("Password", { exact: true }).fill("incorrect-password");
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page.locator("form").getByRole("alert")).toHaveText(
      "Invalid email or password.",
    );

    await page.goto("/register");
    await page.keyboard.press("Tab");
    await expect(page.getByRole("banner").getByRole("link", { name: "CampusMart" })).toBeFocused();
    await tabUntilFocused(page, page.getByLabel("Name", { exact: true }));
    await expect(page.getByLabel("Name", { exact: true })).toBeFocused();
    await page.keyboard.press("Tab");
    const registerEmail = page.getByLabel("Email", { exact: true });
    await expect(registerEmail).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(page.getByLabel("Account type")).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(page.getByLabel("Password", { exact: true })).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(page.getByRole("button", { name: "Show password" })).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(page.getByLabel("Confirm password")).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(page.getByRole("button", { name: "Show confirmation" })).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(page.getByRole("button", { name: "Create account" })).toBeFocused();

    await page.getByLabel("Name", { exact: true }).fill("Duplicate Keyboard User");
    await registerEmail.fill(existingBuyer.email);
    await page.getByLabel("Password", { exact: true }).fill(E2E_PASSWORD);
    await page.getByLabel("Confirm password").fill(E2E_PASSWORD);
    await page.getByRole("button", { name: "Create account" }).click();
    await expect(page.getByText("An account with this email already exists.")).toBeVisible();
    await expect(registerEmail).toHaveAttribute("aria-invalid", "true");
    await expect(registerEmail).toHaveAttribute("aria-describedby", "register-email-error");
  });
});
