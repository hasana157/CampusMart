"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { ProductStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { products, categories, product, vendor } from "@/lib/cache-tags";
import { requireRole } from "@/lib/auth/session";
import { productInputSchema, validateImages } from "@/lib/validation/product";

async function owner() {
  const user = await requireRole("VENDOR");
  const record = await prisma.vendor.findFirst({ where: { ownerId: user.id } });
  if (!record) throw new Error("Vendor profile was not found");
  return record;
}

function refresh(slug: string, id?: string) {
  revalidateTag(products, "max"); revalidateTag(categories, "max"); revalidateTag(vendor(slug), "max");
  if (id) revalidateTag(product(id), "max");
  revalidatePath("/vendor/products"); revalidatePath("/products");
}

export async function saveVendorProduct(formData: FormData, id?: string) {
  try {
    const v = await owner();
    const parsed = productInputSchema.safeParse(Object.fromEntries(formData));
    if (!parsed.success) return { error: parsed.error.issues.map((issue) => issue.message).join(". ") };
    const input = parsed.data;
    if (input.status === "PUBLISHED" && v.status !== "APPROVED") return { error: "Your vendor account must be approved before publishing" };
    const category = await prisma.category.findUnique({ where: { id: input.categoryId }, select: { id: true } });
    if (!category) return { error: "Choose an existing category" };
    const imageUrls = String(formData.get("imageUrls") ?? "").split(/\r?\n/).map((url) => url.trim()).filter(Boolean);
    const imageTypes = imageUrls.map((url) => /\.png(?:[?#]|$)/i.test(url) ? "image/png" : /\.webp(?:[?#]|$)/i.test(url) ? "image/webp" : "image/jpeg");
    const imageErrors = validateImages(imageTypes.map((type) => ({ type, size: 1 })));
    if (imageErrors.length || imageUrls.some((url) => !/^https:\/\//i.test(url) || !/\.(?:jpe?g|png|webp)(?:[?#]|$)/i.test(url))) return { error: imageErrors[0] ?? "Use up to five secure JPEG, PNG or WebP image URLs" };
    if (id) {
      const existing = await prisma.product.findFirst({ where: { id, vendorId: v.id }, select: { id: true } });
      if (!existing) return { error: "Product not found or not owned by this vendor" };
      await prisma.$transaction(async (tx) => {
        await tx.product.update({ where: { id }, data: { ...input, status: input.status as ProductStatus } });
        if (formData.has("imageUrls")) {
          await tx.productImage.deleteMany({ where: { productId: id } });
          await tx.productImage.createMany({ data: imageUrls.map((url, position) => ({ productId: id, url, position })) });
        }
      });
    } else {
      await prisma.product.create({ data: { ...input, status: input.status as ProductStatus, vendorId: v.id,
        images: { create: imageUrls.map((url, position) => ({ url, position })) } } });
    }
    refresh(v.slug, id); return { success: true };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Could not save product" };
  }
}

export async function deleteVendorProduct(formData: FormData) {
  try {
    const v = await owner();
    const id = String(formData.get("id") ?? "");
    const deleted = await prisma.product.deleteMany({ where: { id, vendorId: v.id } });
    if (!deleted.count) return { error: "Product not found or not owned by this vendor" };
    refresh(v.slug, id); return { success: true };
  } catch { return { error: "Could not delete product. Existing orders may prevent deletion." }; }
}
