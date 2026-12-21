import { createHash } from "node:crypto";
import { OrderStatus, ProductStatus, Role, VendorStatus } from "@prisma/client";
import { prisma } from "../src/lib/db";

async function seedBuyerDemo(emailArgument: string | undefined): Promise<void> {
  if (process.env.NODE_ENV === "production") {
    throw new Error("The buyer demo seed is available only outside production.");
  }

  const email = emailArgument?.trim().toLocaleLowerCase();
  if (!email) {
    throw new Error("Usage: npx tsx scripts/seed-buyer-demo.ts <buyer-email>");
  }

  const buyer = await prisma.user.findUnique({
    where: { email },
    select: { id: true, role: true },
  });
  if (!buyer || buyer.role !== Role.BUYER) {
    throw new Error(`No buyer account was found for ${email}.`);
  }

  const stableKey = createHash("sha256").update(buyer.id).digest("hex").slice(0, 20);
  const vendorSlug = `buyer-demo-${stableKey}`;
  const categoryId = `buyer-demo-category`;
  const vendorId = `buyer-demo-vendor-${stableKey}`;
  const productIds = [1, 2, 3].map((number) => `buyer-demo-product-${stableKey}-${number}`);
  const reservedOrderId = `buyer-demo-order-${stableKey}-reserved`;
  const completedOrderId = `buyer-demo-order-${stableKey}-completed`;

  await prisma.$transaction(async (transaction) => {
    await transaction.category.upsert({
      where: { path: "buyer-demo" },
      create: {
        id: categoryId,
        slug: "buyer-demo",
        name: "Buyer demo",
        path: "buyer-demo",
      },
      update: { name: "Buyer demo" },
    });

    const category = await transaction.category.findUniqueOrThrow({
      where: { path: "buyer-demo" },
      select: { id: true },
    });

    await transaction.vendor.upsert({
      where: { slug: vendorSlug },
      create: {
        id: vendorId,
        ownerId: buyer.id,
        slug: vendorSlug,
        name: "Campus Demo Store",
        description: "Sample products for the buyer account demo.",
        status: VendorStatus.APPROVED,
      },
      update: {
        ownerId: buyer.id,
        name: "Campus Demo Store",
        description: "Sample products for the buyer account demo.",
        status: VendorStatus.APPROVED,
      },
    });

    const demoProducts = [
      { title: "Campus notebook", priceCents: 85000, stock: 12 },
      { title: "Study desk lamp", priceCents: 245000, stock: 5 },
      { title: "Reusable water bottle", priceCents: 125000, stock: 0 },
    ];

    for (const [index, product] of demoProducts.entries()) {
      await transaction.product.upsert({
        where: { id: productIds[index] },
        create: {
          id: productIds[index],
          vendorId,
          categoryId: category.id,
          title: product.title,
          description: `Demo listing for ${product.title.toLocaleLowerCase()}.`,
          priceCents: product.priceCents,
          stock: product.stock,
          status: ProductStatus.PUBLISHED,
        },
        update: {
          vendorId,
          categoryId: category.id,
          title: product.title,
          description: `Demo listing for ${product.title.toLocaleLowerCase()}.`,
          priceCents: product.priceCents,
          stock: product.stock,
          status: ProductStatus.PUBLISHED,
        },
      });
    }

    await transaction.order.upsert({
      where: { id: reservedOrderId },
      create: {
        id: reservedOrderId,
        buyerId: buyer.id,
        status: OrderStatus.RESERVED,
        totalCents: demoProducts[0].priceCents + demoProducts[2].priceCents,
        items: {
          create: [
            { productId: productIds[0], quantity: 1, unitPriceCents: demoProducts[0].priceCents },
            { productId: productIds[2], quantity: 1, unitPriceCents: demoProducts[2].priceCents },
          ],
        },
      },
      update: {
        status: OrderStatus.RESERVED,
        totalCents: demoProducts[0].priceCents + demoProducts[2].priceCents,
        items: {
          deleteMany: {},
          create: [
            { productId: productIds[0], quantity: 1, unitPriceCents: demoProducts[0].priceCents },
            { productId: productIds[2], quantity: 1, unitPriceCents: demoProducts[2].priceCents },
          ],
        },
      },
    });

    await transaction.order.upsert({
      where: { id: completedOrderId },
      create: {
        id: completedOrderId,
        buyerId: buyer.id,
        status: OrderStatus.COMPLETED,
        totalCents: demoProducts[1].priceCents * 2,
        items: {
          create: [
            { productId: productIds[1], quantity: 2, unitPriceCents: demoProducts[1].priceCents },
          ],
        },
      },
      update: {
        status: OrderStatus.COMPLETED,
        totalCents: demoProducts[1].priceCents * 2,
        items: {
          deleteMany: {},
          create: [
            { productId: productIds[1], quantity: 2, unitPriceCents: demoProducts[1].priceCents },
          ],
        },
      },
    });

    await transaction.wishlistItem.upsert({
      where: { userId_productId: { userId: buyer.id, productId: productIds[2] } },
      create: { userId: buyer.id, productId: productIds[2] },
      update: {},
    });
  });

  console.info(`Buyer demo data is ready for ${email}.`);
}

seedBuyerDemo(process.argv[2])
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
