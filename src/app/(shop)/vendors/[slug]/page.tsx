import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { ProductCard } from "@/components/shop/product-card";
import { getVendorBySlug, getVendors } from "@/lib/queries/vendors";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 300;

export async function generateStaticParams() {
  const vendors = await getVendors();
  return vendors.slice(0, 20).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const vendor = await getVendorBySlug(slug);
  return vendor
    ? pageMetadata(`${vendor.name} | CampusMart`, vendor.description, `/vendors/${vendor.slug}`)
    : {};
}

export default async function VendorPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const vendor = await getVendorBySlug(slug);
  if (!vendor) notFound();

  return (
    <main className="page-shell space-y-8 py-8">
      <header className="space-y-2">
        <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground"><Link href="/" className="hover:underline">Home</Link><span aria-hidden="true"> / </span><Link href="/vendors" className="hover:underline">Vendors</Link><span aria-hidden="true"> / </span><span aria-current="page">{vendor.name}</span></nav>
        <h1 className="font-heading text-4xl font-medium">{vendor.name}</h1>
        <p className="max-w-3xl text-muted-foreground">{vendor.description}</p>
      </header>
      {vendor.products.length ? (
        <div className="grid grid-cols-2 gap-x-3 gap-y-7 sm:gap-x-5 lg:grid-cols-4">
          {vendor.products.map((product, index) => (
            <ProductCard
              key={product.id}
              product={product}
              vendorName={vendor.name}
              isAboveFold={index === 0}
            />
          ))}
        </div>
      ) : (
        <p className="rounded-[14px] bg-card p-5">This vendor has no published listings yet.</p>
      )}
    </main>
  );
}
