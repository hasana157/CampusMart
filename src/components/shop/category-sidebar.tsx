import Link from "next/link";
import type { Category } from "@prisma/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function CategorySidebar({ categories }: { categories: Category[] }) {
  const topLevel = categories.filter((category) => category.parentId === null);

  return (
    <aside aria-label="Product categories" className="w-full shrink-0 lg:w-60">
      <Card>
        <CardHeader>
          <CardTitle>Browse categories</CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <ul className="space-y-3">
            {topLevel.map((parent) => {
              const children = categories.filter((category) => category.parentId === parent.id);
              return (
                <li key={parent.id}>
                  <Link
                    href={`/categories/${parent.slug}`}
                    className="rounded-sm font-medium hover:text-primary focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    {parent.name}
                  </Link>
                  {children.length > 0 && (
                    <ul className="mt-1 space-y-1 pl-3">
                      {children.map((category) => (
                        <li key={category.id}>
                          <Link
                            href={`/categories/${category.path}`}
                            className="rounded-sm text-sm text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                          >
                            {category.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
          <Link
            href="/products"
            className="mt-4 inline-block rounded-sm text-sm font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-ring"
          >
            View all products
          </Link>
        </CardContent>
      </Card>
    </aside>
  );
}
