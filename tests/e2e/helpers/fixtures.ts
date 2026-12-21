import { randomUUID } from "node:crypto";
import {
  OrderStatus,
  ProductStatus,
  Role,
  VendorStatus,
  type Prisma,
} from "@prisma/client";
import { expect, type Page } from "@playwright/test";
import { hashPassword } from "../../../src/lib/auth/password";
import { prisma } from "../../../src/lib/db";
import { reserveStock } from "../../../src/lib/transactions/reserve";

export const E2E_RUN_ID = (process.env.E2E_RUN_ID ?? "local")
  .toLowerCase()
  .replace(/[^a-z0-9-]/g, "-")
  .slice(0, 40);
export const E2E_PASSWORD = "CampusMart!e2e2026";

type E2EProduct = {
  id: string;
  title: string;
  vendorName: string;
  categoryId: string;
  vendorId: string;
  priceCents: number;
  stock: number;
};

type CleanupScope = {
  prefix?: string;
  userIds?: string[];
  emails?: string[];
  vendorIds?: string[];
  productIds?: string[];
  categoryIds?: string[];
  orderIds?: string[];
};

const trackedUserIds = new Set<string>();
const trackedEmails = new Set<string>();
const trackedVendorIds = new Set<string>();
const trackedProductIds = new Set<string>();
const trackedCategoryIds = new Set<string>();
const trackedOrderIds = new Set<string>();

let passwordHashPromise: Promise<string> | undefined;

function testPasswordHash(): Promise<string> {
  passwordHashPromise ??= hashPassword(E2E_PASSWORD);
  return passwordHashPromise;
}

async function createTestUser(label: string, role: Role, name?: string) {
  const email = uniqueE2EEmail(label);
  const user = await prisma.user.create({
    data: {
      email,
      name: name ?? `E2E ${label}`,
      passwordHash: await testPasswordHash(),
      role,
    },
    select: { id: true, email: true, name: true, role: true },
  });
  trackedUserIds.add(user.id);
  return { ...user, password: E2E_PASSWORD };
}

function labelToken(label: string): string {
  const cleanLabel = label.toLowerCase().replace(/[^a-z0-9-]/g, "-").slice(0, 24);
  return `${cleanLabel}-${Date.now()}-${randomUUID().slice(0, 8)}`;
}

export function uniqueE2EEmail(label: string): string {
  const email = `e2e-${E2E_RUN_ID}-${labelToken(label)}@example.test`;
  trackedEmails.add(email);
  return email;
}

export async function createBuyer(label: string, name?: string) {
  return createTestUser(label, Role.BUYER, name);
}

export async function createVendorOwner(label: string) {
  return createTestUser(label, Role.VENDOR);
}

export async function createPublishedProduct({
  label,
  stock,
  priceCents = 2599,
}: {
  label: string;
  stock: number;
  priceCents?: number;
}): Promise<E2EProduct> {
  const token = labelToken(label);
  const prefix = `e2e-${E2E_RUN_ID}-${token}`;
  const vendorOwner = await createVendorOwner(`${label}-vendor-owner`);
  const category = await prisma.category.create({
    data: {
      slug: prefix,
      name: `E2E ${label} category`,
      path: prefix,
    },
    select: { id: true },
  });
  trackedCategoryIds.add(category.id);

  const vendor = await prisma.vendor.create({
    data: {
      ownerId: vendorOwner.id,
      slug: prefix,
      name: `E2E ${label} vendor`,
      description: "Local Playwright fixture.",
      status: VendorStatus.APPROVED,
    },
    select: { id: true, name: true },
  });
  trackedVendorIds.add(vendor.id);

  const product = await prisma.product.create({
    data: {
      vendorId: vendor.id,
      categoryId: category.id,
      title: `E2E ${label} product ${token}`,
      description: "Local Playwright fixture.",
      priceCents,
      stock,
      status: ProductStatus.PUBLISHED,
    },
    select: { id: true, title: true, priceCents: true, stock: true },
  });
  trackedProductIds.add(product.id);

  return {
    ...product,
    vendorName: vendor.name,
    vendorId: vendor.id,
    categoryId: category.id,
  };
}

export async function createReservation(
  buyerId: string,
  productId: string,
  quantity = 1,
): Promise<string> {
  const result = await reserveStock(buyerId, productId, quantity);
  if (!result.ok) throw new Error(`Could not create E2E reservation: ${result.error}`);
  trackedOrderIds.add(result.orderId);
  return result.orderId;
}

export async function markOrderCompleted(orderId: string): Promise<void> {
  await prisma.order.update({
    where: { id: orderId },
    data: { status: OrderStatus.COMPLETED },
  });
}

export async function addWishlistItem(userId: string, productId: string): Promise<void> {
  await prisma.wishlistItem.create({ data: { userId, productId } });
}

export async function signIn(
  page: Page,
  email: string,
  password = E2E_PASSWORD,
): Promise<void> {
  await page.goto("/login", { waitUntil: "domcontentloaded" });
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/account(?:[/?#]|$)/, { timeout: 20000 });
}

export async function signInWithNext(
  page: Page,
  email: string,
  password: string,
  next: string,
): Promise<void> {
  const query = new URLSearchParams({ next });
  await page.goto(`/login?${query.toString()}`);
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
}

export async function openBuyerSandbox(
  page: Page,
  product: Pick<E2EProduct, "id" | "title">,
): Promise<void> {
  const productStateResponse = page.waitForResponse((response) => {
    const url = new URL(response.url());
    return (
      url.pathname === "/api/buyer/product-state" &&
      url.searchParams.get("productId") === product.id
    );
  });
  await page.goto("/account/dev-sandbox");
  await expect(page.getByRole("heading", { name: "Buyer action sandbox" })).toBeVisible();
  expect((await productStateResponse).ok()).toBe(true);
  const productCard = page.getByRole("listitem").filter({ hasText: product.title });
  await expect(productCard).toBeVisible();
  await expect(productCard.getByRole("region", { name: "Product actions" })).toBeVisible();
}

async function removeE2EData(scope: CleanupScope): Promise<void> {
  const hasScope = Boolean(
    scope.prefix ||
      scope.userIds?.length ||
      scope.emails?.length ||
      scope.vendorIds?.length ||
      scope.productIds?.length ||
      scope.categoryIds?.length ||
      scope.orderIds?.length,
  );
  if (!hasScope) return;

  await prisma.$transaction(async (transaction) => {
    const userFilters: Prisma.UserWhereInput[] = [];
    if (scope.userIds?.length) userFilters.push({ id: { in: scope.userIds } });
    if (scope.emails?.length) userFilters.push({ email: { in: scope.emails } });
    if (scope.prefix) userFilters.push({ email: { startsWith: scope.prefix } });
    const users = userFilters.length
      ? await transaction.user.findMany({
          where: { OR: userFilters },
          select: { id: true },
        })
      : [];
    const userIds = [...new Set([...users.map(({ id }) => id), ...(scope.userIds ?? [])])];

    const vendorFilters: Prisma.VendorWhereInput[] = [];
    if (scope.vendorIds?.length) vendorFilters.push({ id: { in: scope.vendorIds } });
    if (userIds.length) vendorFilters.push({ ownerId: { in: userIds } });
    if (scope.prefix) vendorFilters.push({ slug: { startsWith: scope.prefix } });
    const vendors = vendorFilters.length
      ? await transaction.vendor.findMany({
          where: { OR: vendorFilters },
          select: { id: true },
        })
      : [];
    const vendorIds = [...new Set([...vendors.map(({ id }) => id), ...(scope.vendorIds ?? [])])];

    const productFilters: Prisma.ProductWhereInput[] = [];
    if (scope.productIds?.length) productFilters.push({ id: { in: scope.productIds } });
    if (vendorIds.length) productFilters.push({ vendorId: { in: vendorIds } });
    const products = productFilters.length
      ? await transaction.product.findMany({
          where: { OR: productFilters },
          select: { id: true, categoryId: true },
        })
      : [];
    const productIds = [
      ...new Set([...products.map(({ id }) => id), ...(scope.productIds ?? [])]),
    ];
    const categoryFilters: Prisma.CategoryWhereInput[] = [];
    if (scope.categoryIds?.length) categoryFilters.push({ id: { in: scope.categoryIds } });
    if (scope.prefix) categoryFilters.push({ path: { startsWith: scope.prefix } });
    if (products.length) {
      categoryFilters.push({ id: { in: products.map(({ categoryId }) => categoryId) } });
    }
    const categories = categoryFilters.length
      ? await transaction.category.findMany({
          where: { OR: categoryFilters },
          select: { id: true },
        })
      : [];
    const categoryIds = [
      ...new Set([...categories.map(({ id }) => id), ...(scope.categoryIds ?? [])]),
    ];

    const orderFilters: Prisma.OrderWhereInput[] = [];
    if (scope.orderIds?.length) orderFilters.push({ id: { in: scope.orderIds } });
    if (userIds.length) orderFilters.push({ buyerId: { in: userIds } });
    if (productIds.length) {
      orderFilters.push({ items: { some: { productId: { in: productIds } } } });
    }
    const orders = orderFilters.length
      ? await transaction.order.findMany({
          where: { OR: orderFilters },
          select: { id: true },
        })
      : [];
    const orderIds = [...new Set([...orders.map(({ id }) => id), ...(scope.orderIds ?? [])])];

    const ownerOrProductFilters: Prisma.ReviewWhereInput[] = [];
    const wishlistFilters: Prisma.WishlistItemWhereInput[] = [];
    if (userIds.length) {
      ownerOrProductFilters.push({ userId: { in: userIds } });
      wishlistFilters.push({ userId: { in: userIds } });
    }
    if (productIds.length) {
      ownerOrProductFilters.push({ productId: { in: productIds } });
      wishlistFilters.push({ productId: { in: productIds } });
    }

    if (ownerOrProductFilters.length) {
      await transaction.review.deleteMany({ where: { OR: ownerOrProductFilters } });
      await transaction.wishlistItem.deleteMany({ where: { OR: wishlistFilters } });
    }

    const orderItemFilters: Prisma.OrderItemWhereInput[] = [];
    if (orderIds.length) orderItemFilters.push({ orderId: { in: orderIds } });
    if (productIds.length) orderItemFilters.push({ productId: { in: productIds } });
    if (orderItemFilters.length) {
      await transaction.orderItem.deleteMany({ where: { OR: orderItemFilters } });
    }
    if (productIds.length) {
      await transaction.productImage.deleteMany({ where: { productId: { in: productIds } } });
    }
    if (orderIds.length) await transaction.order.deleteMany({ where: { id: { in: orderIds } } });
    if (productIds.length) await transaction.product.deleteMany({ where: { id: { in: productIds } } });
    if (vendorIds.length) await transaction.vendor.deleteMany({ where: { id: { in: vendorIds } } });
    if (categoryIds.length) {
      await transaction.category.deleteMany({ where: { id: { in: categoryIds } } });
    }
    if (userIds.length) await transaction.user.deleteMany({ where: { id: { in: userIds } } });
  });
}

export async function cleanupTrackedE2EData(): Promise<void> {
  await removeE2EData({
    userIds: [...trackedUserIds],
    emails: [...trackedEmails],
    vendorIds: [...trackedVendorIds],
    productIds: [...trackedProductIds],
    categoryIds: [...trackedCategoryIds],
    orderIds: [...trackedOrderIds],
  });

  trackedUserIds.clear();
  trackedEmails.clear();
  trackedVendorIds.clear();
  trackedProductIds.clear();
  trackedCategoryIds.clear();
  trackedOrderIds.clear();
}

export async function cleanupE2ERun(runId: string): Promise<void> {
  const safeRunId = runId
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "-")
    .slice(0, 40);
  if (!safeRunId) throw new Error("Provide a non-empty E2E run ID.");

  const prefix = `e2e-${safeRunId}-`;
  await removeE2EData({ prefix });
}
