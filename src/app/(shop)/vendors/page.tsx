import Link from "next/link";
import { getVendors } from "@/lib/queries/vendors";
import { pageMetadata } from "@/lib/seo";
export const revalidate=300;
export const metadata=pageMetadata("Vendors | CampusMart","Explore approved CampusMart vendors.","/vendors");
export default async function VendorsPage(){const vendors=await getVendors();return <main className="space-y-5"><h1 className="text-3xl font-bold">Campus vendors</h1>{vendors.length?<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{vendors.map((v)=><Link key={v.id} href={`/vendors/${v.slug}`} className="rounded-xl border p-5"><h2 className="font-semibold">{v.name}</h2><p className="mt-2 text-sm text-muted-foreground">{v.description}</p></Link>)}</div>:<p>Approved vendor storefronts will appear here.</p>}</main>;}
