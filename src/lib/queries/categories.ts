import { unstable_cache } from "next/cache";
import { categories as categoriesTag } from "@/lib/cache-tags";
import { mockCategories } from "./mock-data";

const readCategories = unstable_cache(
  async () => mockCategories,
  ["campusmart-categories-v1"],
  { tags: [categoriesTag], revalidate: 300 },
);

export async function getCategories() {
  return readCategories();
}

export async function getTopLevelCategories() {
  return (await readCategories()).filter((category) => category.parentId === null);
}

export async function getCategoryByPath(path: string) {
  const normalizedPath = path.replace(/^\/+|\/+$/g, "");
  const category = (await readCategories()).find((item) => item.path === normalizedPath);
  return category ?? null;
}

export async function getCategoryById(id: string) {
  return (await readCategories()).find((item) => item.id === id) ?? null;
}
