import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { ProductBuyerPanel } from "@/components/buyer/product-buyer-panel";
import { ProductImage } from "@/components/shop/product-image";
import { ProductCard } from "@/components/shop/product-card";
import { getProductById, getProducts } from "@/lib/queries/products";
import { formatPrice } from "@/lib/money";
import { pageMetadata, productJsonLd } from "@/lib/seo";

export const revalidate = 300;
type Props = { params: Promise<{ id: string }> };

export async function generateStaticParams() {
  const { items } = await getProducts({ limit: 20 });
  return items.map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const item = await getProductById(id);
  return item ? { ...pageMetadata(item.title, item.description, `/products/${item.id}`), openGraph: { title: item.title, description: item.description, url: `/products/${item.id}`, images: item.images.map((image) => image.url), type: "website" } } : {};
}

export default async function ProductPage({ params }: Props) {
  const { id } = await params;
  const product = await getProductById(id);
  if (!product) notFound();
  const related = await getProducts({ categoryPath: product.category.path, limit: 5 });
  const moreProducts = related.items.filter((item) => item.id !== product.id).slice(0, 4);
  const jsonLd = productJsonLd(product);
  const title = product.title.replace(/\s*#\d+\s*$/, "");
  return <main className="page-shell space-y-10 py-8">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground"><Link href="/" className="hover:underline">Home</Link><span aria-hidden="true"> / </span><Link href={`/categories/${product.category.path}`} className="hover:underline">{product.category.name}</Link><span aria-hidden="true"> / </span><span aria-current="page">{title}</span></nav>
    <div className="grid items-start gap-8 md:grid-cols-2">
      <div className="product-media relative aspect-square overflow-hidden rounded-[10px] border border-border bg-[#f7f7fb]"><ProductImage imageUrl={product.images[0]?.url} categoryPath={product.category.path} alt={title} sizes="(max-width: 768px) 100vw, 50vw" isAboveFold /></div>
      <section className="space-y-5"><p className="text-sm text-muted-foreground"><Link className="hover:underline" href={`/vendors/${product.vendor.slug}`}>{product.vendor.name}</Link></p><h1 className="font-heading text-4xl font-medium">{title}</h1><p className="text-2xl font-semibold">{formatPrice(product.priceCents)}</p><p>{product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}</p><p className="leading-relaxed text-muted-foreground">{product.description}</p><ProductBuyerPanel productId={product.id} stock={product.stock} /></section>
    </div>
    <section className="space-y-4"><h2 className="font-heading text-2xl font-medium">Reviews</h2>{product.reviews.length ? <ul className="grid gap-3 sm:grid-cols-2">{product.reviews.map((review, index) => <li key={index} className="rounded-[10px] border border-border p-4"><p className="font-medium">{review.rating} out of 5</p>{review.body && <p className="mt-2 text-sm text-muted-foreground">{review.body}</p>}</li>)}</ul> : <p className="text-sm text-muted-foreground">No reviews yet.</p>}</section>
    {moreProducts.length > 0 && <section className="space-y-4"><h2 className="font-heading text-2xl font-medium">More from {product.category.name}</h2><div className="grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-4">{moreProducts.map((item) => <ProductCard key={item.id} product={item} />)}</div></section>}
  </main>;
}
