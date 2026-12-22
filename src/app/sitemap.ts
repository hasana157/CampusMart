import type { MetadataRoute } from "next";
import { prisma } from "@/lib/db";
import { siteUrl } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, vendors, categories] = await Promise.all([
    prisma.product.findMany({ where: { status: "PUBLISHED" }, select: { id: true, updatedAt: true } }),
    prisma.vendor.findMany({ where: { status: "APPROVED" }, select: { slug: true } }),
    prisma.category.findMany({ select: { path: true } }),
  ]);
  return [{ url: siteUrl }, { url: `${siteUrl}/products` },
    ...products.map((item) => ({ url: `${siteUrl}/products/${item.id}`, lastModified: item.updatedAt })),
    ...vendors.map((item) => ({ url: `${siteUrl}/vendors/${item.slug}` })),
    ...categories.map((item) => ({ url: `${siteUrl}/categories/${item.path}` }))];
}
