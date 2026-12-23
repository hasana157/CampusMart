"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import type { Category } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function CatalogControls({
  categories,
  initialParams,
}: {
  categories: Category[];
  initialParams: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = new URLSearchParams(initialParams);
  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [category, setCategory] = useState(searchParams.get("category") ?? "");
  const [minimum, setMinimum] = useState(searchParams.get("minPrice") ?? "");
  const [maximum, setMaximum] = useState(searchParams.get("maxPrice") ?? "");
  const [inStock, setInStock] = useState(searchParams.get("inStock") === "true");
  const [sort, setSort] = useState(searchParams.get("sort") ?? "newest");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const params = new URLSearchParams(initialParams);
      const normalized = query.trim();
      if (normalized) params.set("q", normalized);
      else params.delete("q");
      params.delete("cursor");

      const next = params.toString();
      if (next !== initialParams) {
        router.replace(next ? `${pathname}?${next}` : pathname, { scroll: false });
      }
    }, 350);

    return () => window.clearTimeout(timer);
  }, [initialParams, pathname, query, router]);

  function applyFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const params = new URLSearchParams(initialParams);
    const updates: Record<string, string> = {
      q: query.trim(),
      category,
      minPrice: minimum,
      maxPrice: maximum,
      sort,
    };

    for (const [key, value] of Object.entries(updates)) {
      if (value) params.set(key, value);
      else params.delete(key);
    }
    if (inStock) params.set("inStock", "true");
    else params.delete("inStock");
    params.delete("cursor");

    const next = params.toString();
    router.push(next ? `${pathname}?${next}` : pathname, { scroll: false });
  }

  return (
    <div className="space-y-5">
      <div>
        <label htmlFor="catalog-search" className="mb-1.5 block text-sm font-medium">
          Search products
        </label>
        <Input
          id="catalog-search"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Try a title or keyword"
        />
      </div>
      <form onSubmit={applyFilters} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div>
          <label htmlFor="catalog-category" className="mb-1.5 block text-sm font-medium">
            Category
          </label>
          <select
            id="catalog-category"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className="h-9 w-full rounded-lg border border-input bg-background px-2.5 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <option value="">All categories</option>
            {categories.map((item) => (
              <option key={item.id} value={item.path}>{item.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="catalog-min-price" className="mb-1.5 block text-sm font-medium">
            Min price
          </label>
          <Input
            id="catalog-min-price"
            type="number"
            min="0"
            step="0.01"
            value={minimum}
            onChange={(event) => setMinimum(event.target.value)}
            placeholder="$0"
          />
        </div>
        <div>
          <label htmlFor="catalog-max-price" className="mb-1.5 block text-sm font-medium">
            Max price
          </label>
          <Input
            id="catalog-max-price"
            type="number"
            min="0"
            step="0.01"
            value={maximum}
            onChange={(event) => setMaximum(event.target.value)}
            placeholder="No limit"
          />
        </div>
        <div>
          <label htmlFor="catalog-sort" className="mb-1.5 block text-sm font-medium">
            Sort by
          </label>
          <select
            id="catalog-sort"
            value={sort}
            onChange={(event) => setSort(event.target.value)}
            className="h-9 w-full rounded-lg border border-input bg-background px-2.5 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <option value="newest">Newest</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
          </select>
        </div>
        <div className="flex items-end gap-3">
          <label className="flex min-h-9 items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={inStock}
              onChange={(event) => setInStock(event.target.checked)}
              className="size-4 accent-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            />
            In stock only
          </label>
          <Button type="submit" className="ml-auto">Apply</Button>
        </div>
      </form>
    </div>
  );
}
