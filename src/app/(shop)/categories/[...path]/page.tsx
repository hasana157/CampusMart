import { notFound } from "next/navigation";
import Link from "next/link";
import { getCategories, getCategoryByPath } from "@/lib/queries/categories";
import { getProducts } from "@/lib/queries/products";
import { formatPrice } from "@/lib/money";
import { pageMetadata } from "@/lib/seo";
export const revalidate = 120;
export async function generateStaticParams() {
  const categories = await getCategories();
  return categories.slice(0, 20).map(({ path }) => ({ path: path.split("/") }));
}
export async function generateMetadata({params}:{params:Promise<{path:string[]}>}){const {path}=await params;const c=await getCategoryByPath(path.join("/"));return c?pageMetadata(`${c.name} | CampusMart`,`Browse ${c.name} products on CampusMart.`,`/categories/${c.path}`):{};}
export default async function CategoryPage({params}:{params:Promise<{path:string[]}>}){const {path}=await params;const fullPath=path.join("/");const category=await getCategoryByPath(fullPath);if(!category)notFound();const result=await getProducts({categoryPath:fullPath,limit:24});return <main className="space-y-6"><header><h1 className="text-3xl font-bold">{category.name}</h1><p>{category._count.products} published listings</p></header>{category.children.length>0&&<nav className="flex flex-wrap gap-2">{category.children.map((child)=><Link className="rounded-full border px-3 py-1" key={child.id} href={`/categories/${child.path}`}>{child.name}</Link>)}</nav>}{result.items.length?<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{result.items.map((p)=><Link className="rounded-xl border p-4" key={p.id} href={`/products/${p.id}`}><h2 className="font-semibold">{p.title}</h2><p>{formatPrice(p.priceCents)}</p></Link>)}</div>:<p>No published products in this category yet.</p>}</main>;}
