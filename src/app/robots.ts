import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: ["/account", "/vendor", "/admin"] }, sitemap: `${siteUrl}/sitemap.xml` };
}
