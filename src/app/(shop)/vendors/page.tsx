import type { Metadata } from "next";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getVendors } from "@/lib/queries/vendors";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Campus vendors",
  description: "Meet approved vendors and explore their campus marketplace listings.",
};

export default async function VendorsPage() {
  const vendors = await getVendors();

  return (
    <main className="space-y-7">
      <header className="space-y-2">
        <p className="text-sm font-medium text-primary">Your campus community</p>
        <h1 className="text-3xl font-bold tracking-tight">Meet the vendors</h1>
        <p className="text-muted-foreground">Browse shops from approved CampusMart vendors.</p>
      </header>
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {vendors.map((vendor) => (
          <li key={vendor.id}>
            <Card className="h-full">
              <CardHeader>
                <CardTitle>{vendor.name}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm leading-6 text-muted-foreground">{vendor.description}</p>
                <Link
                  href={`/vendors/${vendor.slug}`}
                  className="inline-flex min-h-9 items-center rounded-md text-sm font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-ring"
                >
                  Visit vendor
                </Link>
              </CardContent>
            </Card>
          </li>
        ))}
      </ul>
    </main>
  );
}
