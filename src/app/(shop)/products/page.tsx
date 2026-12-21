import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { getProducts } from "@/lib/queries/products";
import { getCategories } from "@/lib/queries/categories";
import { getVendors } from "@/lib/queries/vendors";
import { formatPrice } from "@/lib/money";
import { pageMetadata } from "@/lib/seo";
export const revalidate = 60;
export const metadata: Metadata = pageMetadata("Products | CampusMart", "Browse campus products from approved vendors.", "/products");
export default async function ProductsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams; const value = (key: string) => Array.isArray(params[key]) ? params[key]?.[0] : params[key];
  const search = value("search")?.slice(0, 100); const categoryPath = value("category"); const vendorSlug = value("vendor"); const cursor = value("cursor");
  const [result, cats, vendors] = await Promise.all([getProducts({ search, categoryPath, vendorSlug, cursor, limit: 12 }), getCategories(), getVendors()]);
  return <main className="space-y-6"><header><h1 className="text-3xl font-bold">Campus marketplace</h1><p className="text-muted-foreground">Search products from approved campus vendors.</p></header>
    <form className="flex flex-wrap gap-3" action="/products"><input className="rounded-md border px-3 py-2" name="search" defaultValue={search} placeholder="Search products"/><select className="rounded-md border px-3 py-2" name="category" defaultValue={categoryPath ?? ""}><option value="">All categories</option>{cats.map((c)=><option key={c.id} value={c.path}>{c.name}</option>)}</select><select className="rounded-md border px-3 py-2" name="vendor" defaultValue={vendorSlug ?? ""}><option value="">All vendors</option>{vendors.map((v)=><option key={v.id} value={v.slug}>{v.name}</option>)}</select><button className="rounded-md bg-primary px-4 py-2 text-primary-foreground">Search</button></form>
    {result.items.length ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{result.items.map((p)=><Link key={p.id} href={`/products/${p.id}`} className="overflow-hidden rounded-xl border"><div className="relative aspect-video bg-muted">{p.images[0]&&<Image fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" src={p.images[0].url} alt="" className="object-cover"/>}</div><div className="space-y-1 p-4"><h2 className="font-semibold">{p.title}</h2><p>{formatPrice(p.priceCents)}</p><p className="text-sm text-muted-foreground">{p.stock} in stock · {p.vendor.name}</p></div></Link>)}</div> : <p className="rounded-lg border border-dashed p-8 text-center">No products found. Try another search or category.</p>}
    {result.nextCursor&&<Link className="inline-block rounded-md border px-4 py-2" href={`/products?${new URLSearchParams({...(search?{search}:{}),...(categoryPath?{category:categoryPath}:{}),...(vendorSlug?{vendor:vendorSlug}:{}),cursor:result.nextCursor})}`}>Next products</Link>}
  </main>;
}
