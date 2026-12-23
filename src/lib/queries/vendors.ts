import { VendorStatus, type Vendor } from "@prisma/client";
import { unstable_cache } from "next/cache";
import { vendor as vendorTag } from "@/lib/cache-tags";
import { mockVendors } from "./mock-data";

export async function getVendors(): Promise<Vendor[]> {
  const readVendors = unstable_cache(
    async () => mockVendors.filter((item) => item.status === VendorStatus.APPROVED),
    ["campusmart-approved-vendors-v1"],
    { revalidate: 300 },
  );
  return readVendors();
}

export async function getVendorBySlug(slug: string): Promise<Vendor | null> {
  const readVendor = unstable_cache(
    async () => {
      const item = mockVendors.find((candidate) => candidate.slug === slug);
      return item?.status === VendorStatus.APPROVED ? item : null;
    },
    ["campusmart-approved-vendor-v1", slug],
    { tags: [vendorTag(slug)], revalidate: 300 },
  );
  return readVendor();
}

export async function getVendorById(id: string): Promise<Vendor | null> {
  const item = mockVendors.find((candidate) => candidate.id === id);
  return item?.status === VendorStatus.APPROVED ? item : null;
}
