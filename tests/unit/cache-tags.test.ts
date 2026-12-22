import { describe, expect, it } from "vitest";
import { categories, product, products, vendor } from "../../src/lib/cache-tags";
describe("catalogue cache tags", () => {
  it("uses the shared collection and entity tag formats", () => {
    expect(products).toBe("products"); expect(categories).toBe("categories");
    expect(product("p-1")).toBe("product:p-1"); expect(vendor("books")).toBe("vendor:books");
  });
});
