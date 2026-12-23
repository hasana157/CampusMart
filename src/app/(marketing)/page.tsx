import Image from "next/image";
import Link from "next/link";
import { ProductCard } from "@/components/shop/product-card";
import { getCategories } from "@/lib/queries/categories";
import { getProducts } from "@/lib/queries/products";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 60;
export const metadata = pageMetadata("CampusMart | Campus marketplace", "Buy and sell useful items in your campus community.", "/");

export default async function HomePage() {
  const [{ items }, allCategories] = await Promise.all([getProducts({ limit: 8 }), getCategories()]);
  const categories = allCategories.filter((category) => category.parentId === null).slice(0, 8);
  return <main className="w-full pb-16">
    <section className="bg-[#f7f7fb] py-6 sm:py-10">
      <div className="page-shell">
        <div className="grid overflow-hidden rounded-[10px] border border-border bg-white md:min-h-[440px] md:grid-cols-2">
          <div className="animate-rise flex flex-col justify-center gap-5 p-6 sm:p-10 lg:p-14">
            <h1 className="font-heading text-5xl font-medium leading-[1.02] tracking-tight sm:text-6xl">Buy and sell on campus</h1>
            <p className="animate-rise animate-rise-delay-1 max-w-md text-base leading-relaxed text-muted-foreground sm:text-lg">Find the things you need, or pass along what you no longer do.</p>
            <form action="/products" className="animate-rise animate-rise-delay-2 flex w-full max-w-xl rounded-[10px] border border-border bg-white p-1">
              <label htmlFor="home-search" className="sr-only">Search products</label>
              <input id="home-search" name="search" placeholder="What are you looking for?" className="h-12 min-w-0 flex-1 rounded-l-lg px-3 outline-none sm:px-4" />
              <button className="rounded-lg bg-primary px-4 font-medium text-white hover:opacity-90 sm:px-6">Search</button>
            </form>
          </div>
          <div className="animate-rise animate-rise-delay-1 relative aspect-[4/3] bg-[#f7f7fb] md:aspect-auto md:min-h-[440px]">
            <Image
              src="/products/books.jpg"
              alt="Books available to buy and sell on campus"
              fill
              priority
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
        </div>
      </div>
    </section>
    <section className="page-shell mt-12 space-y-5">
      <h2 className="font-heading text-3xl font-medium">Shop by category</h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {categories.map((category, index) => <Link key={category.id} href={`/categories/${category.path}`} className={`group animate-rise animate-rise-delay-${index % 3} overflow-hidden rounded-[10px] border border-border bg-white focus-visible:ring-2 focus-visible:ring-ring`}>
          <div className="product-media relative aspect-square bg-[#f7f7fb]"><Image src={`/products/${category.path.split("/")[0] === "clothing" ? "clothes" : category.path.split("/")[0] === "stationery" ? "stationary" : category.path.split("/")[0]}.jpg`} alt="" fill sizes="(max-width: 640px) 50vw, 25vw" className="object-cover" /></div>
          <p className="p-3 font-medium">{category.name}</p>
        </Link>)}
      </div>
    </section>
    <section className="page-shell mt-14 space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3"><h2 className="font-heading text-3xl font-medium">Recently listed</h2><Link href="/products" className="text-sm font-medium underline-offset-4 hover:underline">See all products</Link></div>
      {items.length ? <div className="grid grid-cols-2 gap-x-3 gap-y-7 sm:gap-x-5 lg:grid-cols-4">{items.map((product, index) => <ProductCard key={product.id} product={product} isAboveFold={index === 0} />)}</div> : <div className="rounded-[10px] bg-[#f7f7fb] p-6 text-center"><p>New listings are coming soon.</p><Link href="/products" className="mt-3 inline-block underline">Browse products</Link></div>}
    </section>
  </main>;
}
