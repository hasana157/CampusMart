import { expect, test } from "@playwright/test";
import { prisma } from "../../src/lib/db";
import {
  cleanupTrackedE2EData,
  createBuyer,
  createPublishedProduct,
  createReservation,
  markOrderCompleted,
  openBuyerSandbox,
  signIn,
} from "./helpers/fixtures";

async function tabUntilFocused(page: import("@playwright/test").Page, locator: import("@playwright/test").Locator) {
  for (let attempt = 0; attempt < 20; attempt += 1) {
    await page.keyboard.press("Tab");
    if (await locator.evaluate((element) => element === document.activeElement)) return;
  }
  throw new Error("Keyboard navigation did not reach the expected review control.");
}

test.describe("buyer reviews", () => {
  test.skip(!process.env.DATABASE_URL, "requires a configured test database");
  test.afterAll(cleanupTrackedE2EData);

  test("shows the review form only after completion and reports an invalid rating", async ({
    page,
  }) => {
    const buyer = await createBuyer("review-validation");
    const product = await createPublishedProduct({
      label: "review-validation",
      stock: 2,
    });
    const orderId = await createReservation(buyer.id, product.id);

    await signIn(page, buyer.email);
    await page.goto(`/account/orders/${encodeURIComponent(orderId)}`);
    await expect(page.getByRole("heading", { name: "Product reviews" })).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Submit review" })).toHaveCount(0);

    await markOrderCompleted(orderId);
    await page.reload();
    const reviewForm = page.locator("form").filter({
      has: page.getByRole("button", { name: "Submit review" }),
    });
    await expect(reviewForm).toBeVisible();

    await page.getByLabel("1 star").check();
    await page.getByRole("link", { name: "Back to my orders" }).focus();
    await tabUntilFocused(page, page.getByLabel("1 star"));
    await expect(page.getByLabel("1 star")).toBeFocused();
    await expect
      .poll(() => page.getByLabel("1 star").evaluate((element) => element.matches(":focus-visible")))
      .toBe(true);
    await page.keyboard.press("Tab");
    await expect(page.getByLabel("Comment (optional)")).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(page.getByRole("button", { name: "Submit review" })).toBeFocused();

    await reviewForm.evaluate((form) => {
      if (!(form instanceof HTMLFormElement)) {
        throw new Error("The review action is not attached to a form.");
      }
      const rating = form.querySelector<HTMLInputElement>('input[name="rating"]');
      if (!rating) throw new Error("The review form has no rating input.");
      rating.required = false;
      rating.value = "6";
      rating.checked = true;
      form.requestSubmit();
    });
    await expect(page.getByText("Choose a rating from 1 to 5.", { exact: true })).toBeVisible();
    await expect(reviewForm.getByRole("alert")).toHaveText("Check your review details.");
  });

  test("hides ineligible reviews and refreshes the panel to show an existing review", async ({
    page,
  }) => {
    const buyer = await createBuyer("review-panel-state");
    const product = await createPublishedProduct({
      label: "review-panel-state",
      stock: 3,
    });
    const orderId = await createReservation(buyer.id, product.id);

    await signIn(page, buyer.email);
    await openBuyerSandbox(page, product);
    let productCard = page.getByRole("listitem").filter({ hasText: product.title });
    await expect(productCard.getByRole("region", { name: "Product actions" })).toBeVisible();
    await expect(productCard.getByRole("button", { name: "Submit review" })).toHaveCount(0);

    await markOrderCompleted(orderId);
    await page.reload();
    productCard = page.getByRole("listitem").filter({ hasText: product.title });
    const reviewForm = productCard.locator("form");
    await expect(reviewForm).toBeVisible();
    await reviewForm.getByLabel("5 stars").check();
    await reviewForm.getByLabel("Comment (optional)").fill("Works well for campus.");
    await reviewForm.getByRole("button", { name: "Submit review" }).click();

    await expect(productCard.getByText("Your rating: 5 out of 5")).toBeVisible({
      timeout: 20000,
    });
    await expect(productCard.getByText("Works well for campus.", { exact: true })).toBeVisible();
    await expect(productCard.getByRole("button", { name: "Submit review" })).toHaveCount(0);

    await page.reload();
    productCard = page.getByRole("listitem").filter({ hasText: product.title });
    await expect(productCard.getByText("Your rating: 5 out of 5")).toBeVisible();
    await expect(productCard.getByText("Works well for campus.", { exact: true })).toBeVisible();
    await expect(productCard.getByRole("button", { name: "Submit review" })).toHaveCount(0);
  });

  test("submits a review and friendly-rejects a duplicate", async ({
    page,
  }) => {
    const buyer = await createBuyer("review-duplicate");
    const product = await createPublishedProduct({
      label: "review-duplicate",
      stock: 2,
    });
    const orderId = await createReservation(buyer.id, product.id);
    await markOrderCompleted(orderId);

    await signIn(page, buyer.email);
    const secondPage = await page.context().newPage();
    await Promise.all([
      page.goto(`/account/orders/${encodeURIComponent(orderId)}`),
      secondPage.goto(`/account/orders/${encodeURIComponent(orderId)}`),
    ]);

    const forms = [page, secondPage].map((reviewPage) =>
      reviewPage.locator("form").filter({
        has: reviewPage.getByRole("button", { name: "Submit review" }),
      }),
    );
    await Promise.all(forms.map((form) => expect(form).toBeVisible()));
    for (const reviewPage of [page, secondPage]) {
      await reviewPage.getByLabel("5 stars").check();
      await reviewPage.getByLabel("Comment (optional)").fill("A useful campus purchase.");
    }

    const firstAction = page.waitForResponse((response) => {
      const request = response.request();
      return request.method() === "POST" && Boolean(request.headers()["next-action"]);
    });
    await page.getByRole("button", { name: "Submit review" }).click();
    await firstAction;
    const submittedReview = page.getByText("Review submitted.", { exact: true });
    const existingReview = page.getByText("Your rating: 5 out of 5", { exact: true });
    await expect(submittedReview.or(existingReview)).toBeVisible({ timeout: 20000 });

    const duplicateAction = secondPage.waitForResponse((response) => {
      const request = response.request();
      return request.method() === "POST" && Boolean(request.headers()["next-action"]);
    });
    await secondPage.getByRole("button", { name: "Submit review" }).click();
    await duplicateAction;
    await expect(secondPage.locator("form").getByRole("alert")).toHaveText(
      "You have already reviewed this product",
      { timeout: 20000 },
    );

    await page.goto(`/account/orders/${encodeURIComponent(orderId)}`);
    await expect(page.getByText("Your rating: 5 out of 5")).toBeVisible();
    await expect(page.getByText("A useful campus purchase.", { exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Submit review" })).toHaveCount(0);
    const reviewCount = await prisma.review.count({
      where: { productId: product.id, userId: buyer.id },
    });
    expect(reviewCount).toBe(1);
  });
});
