import Link from "next/link";
import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { ProductForm } from "@/components/vendor/product-form";

export default async function EditVendorProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params; const user = await requireRole("VENDOR");
  const [item, categories] = await Promise.all([prisma.product.findFirst({ where: { id, vendor: { ownerId: user.id } }, include: { images: { orderBy: { position: "asc" } } } }), prisma.category.findMany({ orderBy: { name: "asc" } })]);
  if (!item) notFound();
  return <main className="max-w-2xl space-y-4"><Link href="/vendor/products">← Products</Link><h1 className="text-3xl font-bold">Edit product</h1><ProductForm id={id} categories={categories} initial={{ title: item.title, description: item.description, priceCents: item.priceCents, stock: item.stock, categoryId: item.categoryId, status: item.status, imageUrls: item.images.map((image)=>image.url).join("\n") }}/></main>;
}
