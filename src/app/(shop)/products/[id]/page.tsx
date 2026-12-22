import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { ProductBuyerPanel } from "@/components/buyer/product-buyer-panel";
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
  const jsonLd = productJsonLd(product);
  return <main className="space-y-6">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    <div className="grid gap-8 md:grid-cols-2">
      <div className="relative aspect-square overflow-hidden rounded-xl bg-muted">{product.images[0] && <Image fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" src={product.images[0].url} alt={product.title} />}</div>
      <section className="space-y-4"><p className="text-sm text-muted-foreground">{product.category.name} · <Link href={`/vendors/${product.vendor.slug}`}>{product.vendor.name}</Link></p>
        <h1 className="text-3xl font-bold">{product.title}</h1><p>{product.description}</p><p className="text-2xl font-semibold">{formatPrice(product.priceCents)}</p>
        <p>{product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}</p>
        <ProductBuyerPanel productId={product.id} stock={product.stock} />
      </section>
    </div>
  </main>;
}
