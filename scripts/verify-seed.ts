import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

async function main() {
  if (!process.env.DATABASE_URL) {
    console.error("DATABASE_URL is required; seed verification not run.");
    process.exit(2);
  }

  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
  });
  try {
    const [users, vendors, products, orders, parents, children] = await Promise.all([
      prisma.user.count(), prisma.vendor.count(), prisma.product.count(), prisma.order.count(),
      prisma.category.count({ where: { parentId: null } }), prisma.category.count({ where: { parentId: { not: null } } }),
    ]);
    const actual = { users, vendors, products, orders, topLevelCategories: parents, childCategories: children };
    const expected = { users: 500, vendors: 50, products: 2000, orders: 5000, topLevelCategories: 8, childCategories: 32 };
    console.log(JSON.stringify(actual, null, 2));
    if (JSON.stringify(actual) !== JSON.stringify(expected)) process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

void main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
