import { notFound } from "next/navigation";
import Link from "next/link";
import { getVendorBySlug, getVendors } from "@/lib/queries/vendors";
import { formatPrice } from "@/lib/money";
import { pageMetadata } from "@/lib/seo";
export const revalidate=300;
export async function generateStaticParams() {
  const vendors = await getVendors();
  return vendors.slice(0, 20).map(({ slug }) => ({ slug }));
}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const v=await getVendorBySlug(slug);return v?pageMetadata(`${v.name} | CampusMart`,v.description,`/vendors/${v.slug}`):{};}
export default async function VendorPage({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const v=await getVendorBySlug(slug);if(!v)notFound();return <main className="space-y-6"><header><h1 className="text-3xl font-bold">{v.name}</h1><p className="mt-2 text-muted-foreground">{v.description}</p></header>{v.products.length?<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{v.products.map((p)=><Link key={p.id} href={`/products/${p.id}`} className="rounded-xl border p-4"><h2 className="font-semibold">{p.title}</h2><p>{formatPrice(p.priceCents)}</p><p className="text-sm text-muted-foreground">{p.stock} in stock</p></Link>)}</div>:<p>This vendor has no published listings yet.</p>}</main>;}
