import Link from "next/link";
import { getVendors } from "@/lib/queries/vendors";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 300;
export const metadata = pageMetadata(
  "Vendors | CampusMart",
  "Explore approved CampusMart vendors.",
  "/vendors",
);

export default async function VendorsPage() {
  const vendors = await getVendors();

  return (
    <main className="page-shell space-y-6 py-8">
      <h1 className="font-heading text-4xl font-medium">Campus vendors</h1>
      {vendors.length ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {vendors.map((vendor) => (
            <Link
              key={vendor.id}
              href={`/vendors/${vendor.slug}`}
              className="rounded-[14px] bg-card p-5 outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
            >
              <h2 className="font-heading text-xl font-medium">{vendor.name}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{vendor.description}</p>
            </Link>
          ))}
        </div>
      ) : (
        <p>Approved vendor storefronts will appear here.</p>
      )}
    </main>
  );
}
