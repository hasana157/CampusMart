import { ProductStatus } from "@prisma/client";
import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/db";
import { categories } from "@/lib/cache-tags";

export function getCategories() {
  return unstable_cache(() => prisma.category.findMany({ orderBy: [{ parentId: "asc" }, { name: "asc" }] }), ["categories-list"], { revalidate: 300, tags: [categories] })();
}

export async function getCategoryByPath(path: string) {
  const category = await unstable_cache(() => prisma.category.findUnique({
    where: { path },
    include: { children: { orderBy: { name: "asc" } }, _count: { select: { products: { where: { status: ProductStatus.PUBLISHED } } } } },
  }), [`category-path-${path}`], { revalidate: 300, tags: [categories] })();
  return category;
}
