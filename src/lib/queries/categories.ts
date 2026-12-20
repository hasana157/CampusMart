import { Category } from "@prisma/client";

const mockCategory: Category = {
  id: "mock-category",
  parentId: null,
  slug: "mock-category",
  name: "Mock category",
  path: "mock-category",
};

export async function getCategoryByPath(path: string): Promise<Category | null> {
  return path === mockCategory.path ? mockCategory : null;
}
