import { ProductStatus, VendorStatus, type Vendor } from "@prisma/client";
import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/db";
import { products, vendor as vendorTag } from "@/lib/cache-tags";

export async function getVendors(): Promise<Vendor[]> {
  return unstable_cache(
    () =>
      prisma.vendor.findMany({
        where: { status: VendorStatus.APPROVED },
        orderBy: { name: "asc" },
      }),
    ["approved-vendors"],
    { revalidate: 300, tags: [products] },
  )();
}

export async function getVendorBySlug(slug: string): Promise<Vendor | null> {
  return unstable_cache(
    () =>
      prisma.vendor.findFirst({
        where: { slug, status: VendorStatus.APPROVED },
        include: {
          products: {
            where: { status: ProductStatus.PUBLISHED },
            orderBy: [{ createdAt: "desc" }, { id: "desc" }],
            take: 24,
            include: {
              category: true,
              images: { orderBy: { position: "asc" }, take: 1 },
              _count: { select: { reviews: true } },
            },
          },
        },
      }),
    [`vendor-storefront-${slug}`],
    { revalidate: 300, tags: [products, vendorTag(slug)] },
  )();
}

export async function getVendorById(id: string): Promise<Vendor | null> {
  return prisma.vendor.findFirst({
    where: { id, status: VendorStatus.APPROVED },
  });
}
