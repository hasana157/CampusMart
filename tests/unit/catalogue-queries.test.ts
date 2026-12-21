import { beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({ productFindMany: vi.fn(), productFindFirst: vi.fn(), categoryFindUnique: vi.fn(), vendorFindFirst: vi.fn() }));
vi.mock("../../src/lib/db", () => ({ prisma: { product: { findMany: db.productFindMany, findFirst: db.productFindFirst }, category: { findUnique: db.categoryFindUnique }, vendor: { findFirst: db.vendorFindFirst } } }));
vi.mock("next/cache", () => ({ unstable_cache: (fn: (...args: never[]) => unknown) => fn }));
import { getProducts } from "../../src/lib/queries/products";
import { getCategoryByPath } from "../../src/lib/queries/categories";
import { getVendorBySlug } from "../../src/lib/queries/vendors";

describe("catalogue Prisma queries", () => {
  beforeEach(() => vi.clearAllMocks());
  it("filters published products and advances with a stable cursor", async () => {
    db.productFindMany.mockResolvedValue([{ id: "p2" }, { id: "p1" }, { id: "older" }]);
    const page = await getProducts({ cursor: "p9", limit: 2, search: "book", categoryPath: "books/texts", vendorSlug: "shop" });
    expect(db.productFindMany).toHaveBeenCalledWith(expect.objectContaining({ where: expect.objectContaining({ status: "PUBLISHED", vendor: { status: "APPROVED", slug: "shop" } }) }));
    const args = db.productFindMany.mock.calls[0]?.[0];
    expect(args).toMatchObject({ take: 3, cursor: { id: "p9" }, skip: 1, orderBy: [{ createdAt: "desc" }, { id: "desc" }] });
    expect(page).toEqual({ items: [{ id: "p2" }, { id: "p1" }], nextCursor: "p1" });
  });
  it("resolves the exact category path with children and published count", async () => {
    db.categoryFindUnique.mockResolvedValue({ path: "books/texts", children: [], _count: { products: 4 } });
    expect(await getCategoryByPath("books/texts")).toMatchObject({ path: "books/texts", _count: { products: 4 } });
    expect(db.categoryFindUnique).toHaveBeenCalledWith(expect.objectContaining({ where: { path: "books/texts" } }));
  });
  it("resolves only approved vendors and includes published products", async () => {
    db.vendorFindFirst.mockResolvedValue({ slug: "shop", products: [] });
    expect(await getVendorBySlug("shop")).toMatchObject({ slug: "shop" });
    expect(db.vendorFindFirst).toHaveBeenCalledWith(expect.objectContaining({ where: { slug: "shop", status: "APPROVED" } }));
  });
});
