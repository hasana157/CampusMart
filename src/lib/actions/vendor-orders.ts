"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { prisma } from "@/lib/db";
import { products } from "@/lib/cache-tags";
import { requireRole } from "@/lib/auth/session";
import { orderStatusUpdateSchema } from "@/lib/validation/order";

export async function updateVendorOrder(formData: FormData) {
  const user = await requireRole("VENDOR");
  const parsed = orderStatusUpdateSchema.safeParse({ orderId: formData.get("orderId"), status: formData.get("status") });
  if (!parsed.success) return { error: "Invalid order status" };
  const vendor = await prisma.vendor.findFirst({ where: { ownerId: user.id }, select: { id: true } });
  if (!vendor) return { error: "Vendor profile not found" };
  const owned = await prisma.orderItem.findFirst({ where: { orderId: parsed.data.orderId, product: { vendorId: vendor.id } }, select: { id: true } });
  if (!owned) return { error: "Order not found for this vendor" };
  await prisma.order.update({ where: { id: parsed.data.orderId }, data: { status: parsed.data.status } });
  revalidateTag(products, "max"); revalidatePath("/vendor/orders"); revalidatePath("/account/orders");
  return { success: true };
}
