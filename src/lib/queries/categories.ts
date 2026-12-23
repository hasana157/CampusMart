import { ProductStatus } from "@prisma/client";
import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/db";
import { categories as categoriesTag } from "@/lib/cache-tags";
export async function getCategories() {
  return unstable_cache(
    () =>
      prisma.category.findMany({
        orderBy: [{ parentId: "asc" }, { name: "asc" }],
      }),
    ["categories-list"],
    { revalidate: 300, tags: [categoriesTag] },
  )();
}

export async function getTopLevelCategories() {
  return (await getCategories()).filter((category) => category.parentId === null);
}

export async function getCategoryByPath(path: string) {
  return unstable_cache(
    () =>
      prisma.category.findUnique({
        where: { path },
        include: {
          children: { orderBy: { name: "asc" } },
          _count: {
            select: {
              products: { where: { status: ProductStatus.PUBLISHED } },
            },
          },
        },
      }),
    [`category-path-${path}`],
    { revalidate: 300, tags: [categoriesTag] },
  )();
}

export async function getCategoryById(id: string) {
  return prisma.category.findUnique({ where: { id } });
}
