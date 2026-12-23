import type { Metadata } from "next";

const origin = process.env.NEXT_PUBLIC_SITE_URL ?? process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
export const siteUrl = origin.replace(/\/$/, "");

export function pageMetadata(title: string, description: string, path: string): Metadata {
  const canonical = `${siteUrl}${path}`;
  return { title, description, alternates: { canonical }, openGraph: { title, description, url: canonical, siteName: "CampusMart", type: "website" } };
}

export function productJsonLd(product: { id: string; title: string; description: string; priceCents: number; stock: number; images: { url: string }[] }) {
  return { "@context": "https://schema.org", "@type": "Product", name: product.title, description: product.description,
    image: product.images.map((image) => image.url), url: `${siteUrl}/products/${product.id}`,
    offers: { "@type": "Offer", priceCurrency: "PKR", price: (product.priceCents / 100).toFixed(2), availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock" } };
}

export function getSiteUrl(): string {
  const configuredUrl = process.env.NEXT_PUBLIC_APP_URL?.replace(/\/+$/, "");
  return configuredUrl || "https://campusmart.example";
}

export function serializeJsonLd(data: Record<string, unknown>): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
