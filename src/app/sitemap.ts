import type { MetadataRoute } from "next";
import { getCategories } from "@/lib/queries/categories";
import { getHelpArticles } from "@/lib/queries/help";
import { getProducts } from "@/lib/queries/products";
import { getVendors } from "@/lib/queries/vendors";
import { getSiteUrl } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [productPage, vendors, categories, helpArticles] = await Promise.all([
    getProducts({ limit: 50 }),
    getVendors(),
    getCategories(),
    getHelpArticles(),
  ]);
  const baseUrl = getSiteUrl();

  return [
    { url: baseUrl, changeFrequency: "daily", priority: 1 },
    { url: `${baseUrl}/products`, changeFrequency: "daily", priority: 0.9 },
    ...productPage.items.map((item) => ({
      url: `${baseUrl}/products/${item.id}`,
      lastModified: item.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...categories.map((category) => ({
      url: `${baseUrl}/categories/${category.path}`,
      changeFrequency: "weekly" as const,
      priority: category.parentId === null ? 0.7 : 0.6,
    })),
    { url: `${baseUrl}/vendors`, changeFrequency: "weekly", priority: 0.7 },
    ...vendors.map((item) => ({
      url: `${baseUrl}/vendors/${item.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
    ...helpArticles.map((article) => ({
      url: article.slug.length
        ? `${baseUrl}/help/${article.slug.join("/")}`
        : `${baseUrl}/help`,
      changeFrequency: "monthly" as const,
      priority: 0.4,
    })),
  ];
}
