import { Vendor, VendorStatus } from "@prisma/client";

const mockVendor: Vendor = {
  id: "mock-vendor",
  ownerId: "mock-owner",
  slug: "mock-vendor",
  name: "Mock vendor",
  description: "Mock vendor data for contract development.",
  status: VendorStatus.PENDING,
};

export async function getVendorBySlug(slug: string): Promise<Vendor | null> {
  return slug === mockVendor.slug ? mockVendor : null;
}
