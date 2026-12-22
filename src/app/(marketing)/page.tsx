import Link from "next/link";
import { getProducts } from "@/lib/queries/products";
import { formatPrice } from "@/lib/money";
import { pageMetadata } from "@/lib/seo";
export const revalidate = 60;
export const metadata = pageMetadata("CampusMart | Campus marketplace", "Buy and sell useful items in your campus community.", "/");
export default async function HomePage() {
  const { items } = await getProducts({ limit: 8 });
  return <main className="space-y-8"><section className="rounded-2xl bg-muted p-8 md:p-12"><p className="font-medium text-primary">Your campus marketplace</p><h1 className="mt-2 text-4xl font-bold">Find what you need. Sell what you make.</h1><p className="mt-3 max-w-xl text-muted-foreground">Shop listings from approved vendors in your campus community.</p><Link className="mt-6 inline-block rounded-md bg-primary px-5 py-3 text-primary-foreground" href="/products">Browse products</Link></section><section className="space-y-4"><div className="flex justify-between"><h2 className="text-2xl font-semibold">Recently listed</h2><Link href="/products">See all products</Link></div>{items.length?<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{items.map((p)=><Link key={p.id} href={`/products/${p.id}`} className="rounded-xl border p-4"><h3 className="font-semibold">{p.title}</h3><p>{formatPrice(p.priceCents)}</p></Link>)}</div>:<p>New listings are coming soon.</p>}</section><Link href="/help">How CampusMart works</Link></main>;
}
