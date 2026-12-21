import { randomUUID } from "node:crypto";
import { ProductStatus, Role, VendorStatus } from "@prisma/client";
import { prisma } from "../src/lib/db";
import { reserveStock } from "../src/lib/transactions/reserve";

async function runConcurrencyDemo(): Promise<void> {
  if (process.env.NODE_ENV === "production") {
    throw new Error("The concurrency demo cannot run in production.");
  }

  const suffix = randomUUID();
  const buyerIds: string[] = [];
  let categoryId: string | undefined;
  let vendorId: string | undefined;
  let productId: string | undefined;

  try {
    for (let index = 0; index < 20; index += 1) {
      const buyer = await prisma.user.create({
        data: {
          email: `concurrency-demo-${suffix}-${index}@example.test`,
          name: `Concurrency Demo Buyer ${index + 1}`,
          passwordHash: "demo-only",
          role: Role.BUYER,
        },
        select: { id: true },
      });
      buyerIds.push(buyer.id);
    }

    const category = await prisma.category.create({
      data: {
        slug: `concurrency-demo-${suffix}`,
        name: "Concurrency demo category",
        path: `concurrency-demo-${suffix}`,
      },
      select: { id: true },
    });
    categoryId = category.id;

    const vendor = await prisma.vendor.create({
      data: {
        ownerId: buyerIds[0],
        slug: `concurrency-demo-${suffix}`,
        name: "Concurrency Demo Vendor",
        description: "Temporary data for the reservation concurrency demonstration.",
        status: VendorStatus.APPROVED,
      },
      select: { id: true },
    });
    vendorId = vendor.id;

    const product = await prisma.product.create({
      data: {
        vendorId: vendor.id,
        categoryId: category.id,
        title: "Concurrency demo product",
        description: "Five available units; twenty buyers attempt to reserve one.",
        priceCents: 1000,
        stock: 5,
        status: ProductStatus.PUBLISHED,
      },
      select: { id: true },
    });
    productId = product.id;

    const results = await Promise.all(
      buyerIds.map((buyerId) => reserveStock(buyerId, product.id, 1)),
    );
    console.table(
      results.map((result, index) => ({
        buyer: index + 1,
        outcome: result.ok ? "reserved" : "failed",
        reason: result.ok ? "" : result.error,
        orderId: result.ok ? result.orderId : "",
      })),
    );

    const finalProduct = await prisma.product.findUniqueOrThrow({
      where: { id: product.id },
      select: { stock: true },
    });
    const orderCount = await prisma.order.count({
      where: { buyerId: { in: buyerIds } },
    });
    console.info(`Successful reservations: ${results.filter((result) => result.ok).length}`);
    console.info(`Orders created: ${orderCount}`);
    console.info(`Remaining stock: ${finalProduct.stock}`);
  } finally {
    if (buyerIds.length > 0) {
      const orders = await prisma.order.findMany({
        where: { buyerId: { in: buyerIds } },
        select: { id: true },
      });
      if (orders.length > 0) {
        await prisma.orderItem.deleteMany({
          where: { orderId: { in: orders.map((order: { id: string }) => order.id) } },
        });
        await prisma.order.deleteMany({
          where: { id: { in: orders.map((order) => order.id) } },
        });
      }
    }
    if (productId) {
      await prisma.wishlistItem.deleteMany({ where: { productId } });
      await prisma.product.delete({ where: { id: productId } });
    }
    if (vendorId) await prisma.vendor.delete({ where: { id: vendorId } });
    if (categoryId) await prisma.category.delete({ where: { id: categoryId } });
    if (buyerIds.length > 0) {
      await prisma.user.deleteMany({ where: { id: { in: buyerIds } } });
    }
  }
}

runConcurrencyDemo()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
